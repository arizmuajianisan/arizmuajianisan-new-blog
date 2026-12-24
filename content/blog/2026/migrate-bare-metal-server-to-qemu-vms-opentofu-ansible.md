---
title: "From Bare Metal to QEMU VMs with OpenTofu and Ansible"
author: "arizmuajianisan"
pubDatetime: 2026-12-07
description: "How I split one production Docker host into single-role QEMU/KVM VMs, built with OpenTofu and the libvirt provider and set up with Ansible."
featured: false
draft: false
tags:
  - qemu
  - automation
  - deployment
  - linux
ogImage: "/images/blog/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible/cover.webp"
---

One physical server ran everything at work: 25 Docker Compose stacks for production, Jenkins, Portainer, Ollama, and the staging VM. I turned it into a hypervisor that only runs VMs, each with one role. OpenTofu declares the VMs through libvirt, cloud-init does the first boot, and Ansible handles everything after that. This post covers the layout, the code, and the problems I hit along the way. If OpenTofu is new to you, start with [OpenTofu for Beginners](/blog/2026/opentofu-create-kvm-virtual-machine), which builds one VM from a single file.

![One bare-metal server running every Docker stack, next to the same server as a KVM hypervisor running separate tools, prod-app, prod-db and staging VMs](/images/blog/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible/cover.webp)

## Why move off bare metal

Every change to the host touched production. An apt upgrade, a Docker restart, or a full disk hit all 72 containers at once. The databases shared the host with everything else, and nothing separated platform services from applications or applications from data.

The goal was simple: the physical server runs KVM, SSH, monitoring agents and backups, and nothing else. Each workload gets a VM with a single role.

This is logical isolation, not high availability. All the VMs still share one machine, so if it goes down, everything goes down with it. That is why the backups have to leave the server.

## What you need

- A Linux server with KVM and libvirt. Mine runs Ubuntu with libvirt 10.0, 32 threads and 125 GiB of RAM.
- [OpenTofu](https://opentofu.org/) 1.12 or newer on your laptop (`choco install opentofu` on Windows).
- The `dmacvicar/libvirt` provider, pinned to an exact version. I use `0.9.9`.
- Ansible, run through [uv](https://docs.astral.sh/uv/)'s `uvx`: it fetches a pinned `ansible-core` into a cache, so neither the laptop nor the server needs a permanent install.
- The Ubuntu 24.04 cloud image, a dated release rather than `current`.

## The layout

| VM | Role | vCPU / RAM |
| :--- | :--- | :--- |
| `tools` | Traefik, cloudflared, Portainer, Harbor, Infisical | 6 / 32 GB |
| `prod-app` | Production backends and frontends | 4 / 8 GB |
| `prod-db` | PostgreSQL 18 + PgBouncer, MQTT broker | 6 / 16 GB |
| `staging` | Already a VM; left as it is | 4 / 15 GB |

Before sizing `prod-app`, I took one `docker stats --no-stream` sample on the old host. 72 running containers used about half a core and 7.8 GiB of RAM in total, legacy databases included. Every frontend container used less than 30 MiB. So 4 vCPU and 8 GB is enough for the new services, and the VM can grow without being redefined (see Step 3).

Some rules apply to every VM:

- CPU mode `host-passthrough`, so the guests see the real CPU features.
- RAM is never overcommitted. `prod-db` has no memory balloon.
- `maxvcpus` and `maxMemory` are set above the starting values, so a resize is `virsh setvcpus` or `virsh setmem`, not a redefine.

## Step 1: Describe every VM in one YAML file

`vms.yaml` is the single source of truth. OpenTofu reads it to build the VMs, and Ansible reads it to prepare the host. Sizes, disks, MAC addresses and IPs live here and nowhere else.

```yaml
base_image:
  file: ubuntu-24.04-cloudimg-20261017.qcow2
  url: https://cloud-images.ubuntu.com/noble/20261017/noble-server-cloudimg-amd64.img
  sha256: 04e8f2461a16a44e78a370284471f29616cdd9baf1893df25807b71f985b6c94

vms:
  tools:
    vcpu: 6
    max_vcpu: 8
    memory_gib: 32
    max_memory_gib: 48
    os_disk_gib: 60
    data_disk_gib: 500
    nics:
      - { name: nat0, network: default, mac: "52:54:00:0b:00:01", dhcp_ip: 192.168.122.11 }
      - { name: app0, network: app-net, mac: "52:54:00:0b:00:02", address: 10.10.10.11/24 }
      - { name: db0,  network: db-net,  mac: "52:54:00:0b:00:03", address: 10.10.20.11/24 }

  prod-db:
    vcpu: 6
    max_vcpu: 8
    memory_gib: 16
    max_memory_gib: 16
    balloon: false
    os_disk_gib: 40
    data_lv: { vg: ubuntu-vg, name: prod-db-data, size_gib: 120 }
    nics:
      - { name: nat0, network: default, mac: "52:54:00:0d:00:01", dhcp_ip: 192.168.122.13 }
      - { name: db0,  network: db-net,  mac: "52:54:00:0d:00:03", address: 10.10.20.13/24 }
```

The addressing follows one pattern: staging is `.10`, tools `.11`, prod-app `.12`, prod-db `.13` on every network. The MAC is `52:54:00:<last octet in hex>:00:<nic number>`. When I see an address or a MAC in a log, I know which VM and which NIC it belongs to.

![The toolchain: vms.yaml feeds Ansible host preparation and OpenTofu; OpenTofu talks to libvirt over an SSH tunnel to create QEMU VMs; cloud-init runs once at first boot; Ansible configures everything after that](/images/blog/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible/toolchain.webp)

## Step 2: Prepare the host with Ansible

A few things have to exist on the host before OpenTofu can build anything. An Ansible playbook creates them. It only ever creates, and never removes or resizes:

- **The base cloud image.** The server downloads it itself and checks it against the SHA256 in `vms.yaml`. My laptop's link to the server is slow, so I don't push the image through it.
- **DHCP reservations** on libvirt's NAT network, added live with `virsh net-update ... --live --config`, so the running staging VM is not restarted.
- **The directory for bulk data disks** on the HDD.
- **A raw LVM volume for PostgreSQL.** The playbook refuses to create it if the volume group would keep less than 20 GB free, because that space is needed for LVM snapshots during backups.

I deliberately did not make a libvirt *logical* pool on that volume group. It also holds the host's root LV, and one wrong `pool-delete` would wipe the host. Ansible creates the LV, and the VM attaches it by path.

## Step 3: Build the VMs with OpenTofu

OpenTofu talks to libvirt on the server through an SSH tunnel to its socket, so libvirt never listens on the network:

```bash
# Terminal 1: forward the libvirt socket to the laptop
ssh -N -L 127.0.0.1:16509:/run/libvirt/libvirt-sock <your-server>

# Terminal 2
export TF_VAR_state_passphrase='...'
tofu init && tofu plan
tofu apply
```

```hcl
provider "libvirt" {
  uri = "qemu+tcp://127.0.0.1:16509/system"
}
```

I picked OpenTofu over Terraform for one feature: built-in state encryption. The state contains the cloud-init content, and I keep it in git to keep things simple. With `enforced = true`, OpenTofu refuses to write an unencrypted state:

```hcl
terraform {
  required_providers {
    libvirt = { source = "dmacvicar/libvirt", version = "= 0.9.9" }
  }

  encryption {
    key_provider "pbkdf2" "main" {
      passphrase = var.state_passphrase
    }
    method "aes_gcm" "main" {
      keys = key_provider.pbkdf2.main
    }
    state {
      method   = method.aes_gcm.main
      enforced = true
    }
    plan {
      method   = method.aes_gcm.main
      enforced = true
    }
  }
}
```

Git gives you no state locking. Only one person runs `tofu apply` at a time: run `git pull --rebase` first, then commit and push the new state straight after. Before a second person or a Jenkins job runs `apply`, this has to move to a remote backend with locking.

Each VM is one module call, looped over `vms.yaml`:

```hcl
locals {
  platform = yamldecode(file("${path.module}/vms.yaml"))
}

module "vm" {
  source   = "./modules/vm"
  for_each = local.platform.vms

  name           = each.key
  vcpu           = each.value.vcpu
  max_vcpu       = each.value.max_vcpu
  memory_gib     = each.value.memory_gib
  max_memory_gib = each.value.max_memory_gib
  os_disk_gib    = each.value.os_disk_gib
  data_disk_gib  = try(each.value.data_disk_gib, 0)
  nics           = each.value.nics
}
```

Inside the module, the OS disk is a thin qcow2 overlay on the base image (provider 0.9.9 has no volume clone), and every disk has `prevent_destroy`:

```hcl
resource "libvirt_volume" "os" {
  name          = "${var.name}.qcow2"
  pool          = var.images_pool
  capacity      = var.os_disk_gib
  capacity_unit = "GiB"
  target        = { format = { type = "qcow2" } }
  backing_store = { path = var.base_volume_path, format = { type = "qcow2" } }

  lifecycle {
    prevent_destroy = true
  }
}
```

The domain uses UEFI with Secure Boot on the `q35` machine type, virtio for disks and NICs, and a QEMU guest agent channel. The PostgreSQL disk is the raw LV, attached with `cache=none` and `io=native`, so the host's page cache doesn't sit between PostgreSQL and the disk.

cloud-init runs only once per VM. I set `ignore_changes` on the seed disk, so editing the cloud-init template later never rebuilds a running VM. Every change after the first boot goes through Ansible.

## Step 4: Separate the networks

![Traffic path: a Cloudflare tunnel reaches cloudflared and Traefik on the tools VM, which routes over the isolated app-net to prod-app, which reaches prod-db over the isolated db-net; every VM also has a NAT NIC for updates](/images/blog/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible/networks.webp)

| Network | Type | Members | Purpose |
| :--- | :--- | :--- | :--- |
| `app-net` | isolated, `10.10.10.0/24` | tools, prod-app | Traefik to the applications |
| `db-net` | isolated, `10.10.20.0/24` | tools, prod-app, prod-db | Database access only |
| `default` | libvirt NAT | every VM (`nat0`) | apt, image pulls, SSH through the host |
| LAN | macvtap on the host NIC | tools, prod-app, prod-db (MQTT only) | Office access, one static IP per VM |

The isolated networks have no forward block in libvirt, so they have no route out. Application ports listen on `app-net`, not on the LAN. The Docker API of `prod-app` is never exposed over TCP. Traefik on `tools` routes to it through its file provider, from YAML kept in git. The entry point in front of it is the same Cloudflare Tunnel and Traefik setup I described in [Standard Deployment with Traefik](/blog/2026/standard-deployment-with-traefik).

For LAN access I used **macvtap in bridge mode** instead of a `br0` bridge. A bridge would move the host's only uplink address onto `br0`, and if that goes wrong you lose the server over SSH. `netplan try` cannot roll that change back. macvtap doesn't touch the host's network config at all. The catch: the host and the guests can't reach each other over their LAN IPs. They use the NAT or the isolated networks for that, and one `/32` route on the guests sends traffic for the host's LAN address through NAT.

## Step 5: Configure the VMs with Ansible

Once OpenTofu has built the VMs, one Ansible playbook sets up all of them the same way. For a smaller playbook you can try yourself, see [Ansible for Beginners](/blog/2026/ansible-first-playbook-ubuntu-server). Mine covers:

- Timezone, unattended upgrades, and `/etc/hosts` entries for the isolated networks (they have no DNS).
- SSH hardening and a sudo password. The passwordless sudo rule from cloud-init is removed last, and only after a password is set.
- UFW allowing SSH only.
- The data disk formatted as ext4 and mounted on `/srv/data`. The playbook never formats a disk that already has any signature on it.
- Docker Engine and Compose pinned to the versions staging runs, because that is where the images are tested.
- Zabbix agent 2, registered automatically.

Every playbook gets a dry run first (`ansible-playbook ... --check --diff`), on one VM before the rest.

## Step 6: Move workloads one at a time

The VMs are only half of the work. Applications move to `prod-app` one at a time. Each one gets tested on a temporary host name before its route changes, and each has its own rollback: point the route back at the old host. When the last application has moved, Docker stops on the host and the server becomes a hypervisor only.

This part is still going. The platform VMs are built, and the applications move over in maintenance windows.

## Problems I hit

**The provider redefines the VM on every domain change.** With `dmacvicar/libvirt` 0.9.9, any change to a `libvirt_domain` runs as a graceful shutdown, then undefine, then redefine. The plan still says "update in-place". I added a NIC to two VMs in one `tofu apply`. Both shut down, then the undefine failed because the VMs had snapshots, and both stayed off. Production was down for a few minutes until I started them again. Now I treat every domain change as a production maintenance window, and I read "update in-place" on a domain as "reboot".

To add the NIC safely, I attached it with `virsh attach-interface ... --config` on the shut-off VM. Then I added the same interface to the domain in the state (`tofu state pull`, edit, `tofu state push`) until `tofu plan` showed no changes. `tofu import` doesn't help here: it reads the full libvirt XML, and the plan then wants to rewrite the whole domain.

**AppArmor and the backing image.** AppArmor's `virt-aa-helper` only follows the qcow2 backing chain for disks given as a file path, so the module passes every disk by path. Given as pool and volume, QEMU can't open the base image under the overlay.

**Snapshots and raw disks don't mix.** libvirt 10.0 needs every writable disk in an internal snapshot, so `prod-db` (with its raw LV) gets no snapshots. It is rebuilt from code instead, and its data is protected by PostgreSQL dumps. I also avoid external snapshots, because they change the disk path in the domain XML and break the OpenTofu state.

**The company network blocks plain-HTTP Ubuntu mirrors.** apt got a 403 over HTTP and worked over HTTPS. cloud-init has to write HTTPS apt sources before any package step runs.

**An Ansible task reported "changed" on every run.** The base image task set the file's owner and mode, but libvirt changes the ownership of a backing file every time a VM starts. I removed owner and mode from that task.

## What I'd do differently

I would start with macvtap. My first attempt used a bridge on a tagged VLAN, and I removed it the same day. I would also check the libvirt provider's update behavior on a throwaway VM before trusting "update in-place" on production.

Two things are still open. The backups need an off-host target, because a copy on the same server doesn't protect against losing the server. My estimate is about 100 GB for a few months of compressed database dumps plus application files. OS disks are not copied, because OpenTofu and Ansible can rebuild them. And the OpenTofu state needs a remote backend with locking before anyone else runs `apply`.
