---
title: "OpenTofu for Beginners: Create a KVM Virtual Machine from Code"
author: "arizmuajianisan"
pubDatetime: 2026-12-25
description: "What OpenTofu does, a one-VM example to try on your own KVM host, and what I learned using it to build the production VMs I run at work."
featured: false
draft: false
tags:
  - opentofu
  - automation
  - qemu
  - linux
# ogImage: "/images/blog/opentofu-create-kvm-virtual-machine/cover.webp"
---

OpenTofu creates infrastructure from text files. You describe the machine you want, it shows you what it will change, and it makes the change when you say yes. This post explains how that works, gives you one file that builds a VM on your own Linux server, and shares what I learned using it on production VMs.

I came to it with a real problem. One physical server at work ran everything, and I wanted to split it into virtual machines with one role each. The full migration is in [From Bare Metal to QEMU VMs with OpenTofu and Ansible](/blog/2026/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible). This post is about the tool itself.

## Why not create the VM by hand

You can create a VM with `virt-install` or a few clicks in virt-manager. For one test VM, that is fine.

I needed three: one for platform tools, one for the applications, and one for the databases. Each has its own CPU, memory, disks, network cards, MAC addresses and IPs. Made by hand, those choices live in my shell history and my memory. Six months later nobody can say why a VM has 32 GB of RAM, or rebuild it the same way.

With OpenTofu, those choices live in git. The files are the documentation, and the same files build the VM.

## How OpenTofu works

There are four things to know:

- **Configuration.** `.tf` files written in a language called HCL. You write the result you want, not the steps to get there.
- **Provider.** A plugin that talks to one platform. There are providers for AWS, Cloudflare, GitHub and many more. I use `dmacvicar/libvirt`, which manages KVM virtual machines.
- **State.** A file where OpenTofu records what it created, so it can match your code to the real machine.
- **Plan and apply.** `tofu plan` compares the code, the state and the real infrastructure, then lists the differences. `tofu apply` makes the changes.

The plan is what sold me on this way of working. I can read a change before it happens.

### OpenTofu or Terraform?

OpenTofu is a fork of Terraform. HashiCorp moved Terraform from an open-source license to the Business Source License in August 2023, and the community answered with OpenTofu. It is licensed under MPL 2.0 and lives under the Linux Foundation. The language and the workflow are the same, so most Terraform tutorials still help you: type `tofu` where they say `terraform`.

I picked OpenTofu for one feature: built-in state encryption. More on that below.

## Build your first VM

### What you need

- A Linux machine with KVM and libvirt, with the usual `default` storage pool and `default` NAT network running. Check with `virsh -c qemu:///system pool-list` and `virsh -c qemu:///system net-list`.
- A user in the `libvirt` group.
- An SSH key pair.
- OpenTofu 1.12 or newer. On Windows, `winget install --exact --id=OpenTofu.Tofu`. On macOS, `brew install opentofu`. For Linux, follow the [install guide](https://opentofu.org/docs/intro/install/).

### Step 1: Write the file

Create an empty folder and save this as `main.tf`. It is a smaller version of what I run at work:

```hcl
terraform {
  required_version = ">= 1.12.0"

  required_providers {
    libvirt = {
      source  = "dmacvicar/libvirt"
      version = "= 0.9.9"
    }
  }
}

provider "libvirt" {
  uri = "qemu:///system"
}

variable "ssh_public_key" {
  type        = string
  description = "Public key allowed to log in to the VM"
}

# The Ubuntu cloud image, downloaded once
resource "libvirt_volume" "base" {
  name   = "ubuntu-24.04-base.qcow2"
  pool   = "default"
  target = { format = { type = "qcow2" } }
  create = {
    content = {
      url = "https://cloud-images.ubuntu.com/noble/20261017/noble-server-cloudimg-amd64.img"
    }
  }
}

# The VM's own disk: a thin layer on top of the base image
resource "libvirt_volume" "os" {
  name          = "lab.qcow2"
  pool          = "default"
  capacity      = 20
  capacity_unit = "GiB"
  target        = { format = { type = "qcow2" } }
  backing_store = {
    path   = libvirt_volume.base.path
    format = { type = "qcow2" }
  }
}

# First-boot settings: hostname, user, SSH key
resource "libvirt_cloudinit_disk" "seed" {
  name      = "lab-cloudinit"
  meta_data = yamlencode({ "instance-id" = "lab", "local-hostname" = "lab" })
  user_data = <<-EOF
    #cloud-config
    ssh_pwauth: false
    users:
      - name: ops
        groups: [sudo]
        shell: /bin/bash
        sudo: "ALL=(ALL) NOPASSWD:ALL"
        ssh_authorized_keys:
          - ${var.ssh_public_key}
  EOF
}

resource "libvirt_volume" "seed" {
  name   = "lab-cloudinit.iso"
  pool   = "default"
  target = { format = { type = "iso" } }
  create = { content = { url = libvirt_cloudinit_disk.seed.path } }
}

resource "libvirt_domain" "lab" {
  name        = "lab"
  type        = "kvm"
  running     = true
  vcpu        = 2
  memory      = 2
  memory_unit = "GiB"
  cpu         = { mode = "host-passthrough" }

  os = {
    type         = "hvm"
    type_arch    = "x86_64"
    type_machine = "q35"
    boot_devices = [{ dev = "hd" }]
  }

  features = { acpi = true }

  devices = {
    disks = [
      {
        device = "disk"
        source = { file = { file = libvirt_volume.os.path } }
        target = { dev = "vda", bus = "virtio" }
        driver = { name = "qemu", type = "qcow2" }
      },
      {
        device    = "cdrom"
        read_only = true
        source    = { file = { file = libvirt_volume.seed.path } }
        target    = { dev = "sda", bus = "sata" }
        driver    = { name = "qemu", type = "raw" }
      }
    ]
    interfaces = [{
      model  = { type = "virtio" }
      source = { network = { network = "default" } }
    }]
    consoles = [{ target = { type = "serial", port = 0 } }]
  }
}
```

It looks long, but it is only five resources:

1. `libvirt_volume.base` downloads the Ubuntu cloud image.
2. `libvirt_volume.os` is the VM's own disk. It stores only the differences from the base image, so it starts small. Never delete the base image while a VM uses it.
3. `libvirt_cloudinit_disk.seed` holds the first-boot settings: the user and the SSH key.
4. `libvirt_volume.seed` uploads those settings as a small ISO.
5. `libvirt_domain.lab` is the VM. "Domain" is libvirt's word for a virtual machine.

You never tell OpenTofu the order. The domain refers to `libvirt_volume.os.path`, so OpenTofu knows the disk comes first.

I pin the provider to an exact version. Its syntax changed a lot in 0.9, so many older examples online no longer work with it.

### Step 2: Plan, then apply

```bash
export TF_VAR_ssh_public_key="$(cat ~/.ssh/id_ed25519.pub)"

tofu init     # downloads the provider
tofu plan     # shows what will be created, changes nothing
tofu apply    # shows the plan again and asks for "yes"
```

Read the last line of the plan every time. On the first run it should say 5 to add, 0 to change, 0 to destroy. If a plan wants to destroy something you didn't expect, stop there.

### Step 3: Log in

Give the VM a minute to boot, then ask libvirt for its address:

```bash
virsh -c qemu:///system domifaddr lab
ssh ops@<the-address>
```

Now run `tofu plan` again. It should report no changes, because the code and the machine match. When you finish experimenting, `tofu destroy` removes everything this folder created.

## How I use it at work

The production setup follows the same idea with a few additions.

**All the VMs are in one YAML file.** `vms.yaml` lists the size, disks and network cards of each VM. OpenTofu loops over it and calls the same module for every entry. A new VM is a new block of YAML, not a new copy of the code.

That file also keeps the history. I sized the application VM at 8 GB from a measurement on the old server. Then the number of applications on it grew a lot, so I raised it to 16 GB. The whole change in the code was one line:

```diff
   prod-app:
     vcpu: 4
     max_vcpu: 8
-    memory_gib: 8
+    memory_gib: 16
     max_memory_gib: 16
```

**OpenTofu runs on my laptop.** Nothing is installed on the server. OpenTofu reaches libvirt through an SSH tunnel, so libvirt never listens on the network.

**The state is encrypted.** The state can hold sensitive values in plain text. I keep mine in git, so it has to be encrypted first. OpenTofu does that with an `encryption` block and a passphrase. The [migration post](/blog/2026/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible) has the full block.

**The VMs cannot be destroyed by accident.** Every production VM and disk has this:

```hcl
lifecycle {
  prevent_destroy = true
}
```

If a plan would delete or replace one of them, OpenTofu stops with an error.

## What I learned the hard way

**"Update in-place" can still mean downtime.** I added a network card to two production VMs in one `tofu apply`. The plan said "update in-place", which sounded safe. With version 0.9.9 of the libvirt provider, it means shut down, remove the definition, and define the VM again. The VMs had snapshots, so libvirt refused the second step, and both stayed off. Production was down for a few minutes until I started them again.

The plan tells you what will change. It doesn't always tell you how the provider will do it. Test each kind of change on a throwaway VM first, like the one above.

**Losing the state passphrase is serious.** Without it, OpenTofu cannot read the state, and I would have to import every resource again. Keep it in a password manager from the first day.

**Git does not lock the state.** Two people running `tofu apply` at the same time can break it. Git works for me because only one person applies at a time. A team should use a remote backend with locking.

## Where OpenTofu stops and Ansible starts

After `tofu apply`, you have a running Ubuntu machine with a user and an SSH key. It has no firewall rules, no Docker and no monitoring.

You could put all of that in cloud-init. I tried to keep cloud-init small, because it does its setup on the first boot only. If I change the template next month, the VMs already running don't get the change.

That is the job I give to Ansible. It connects over SSH, checks each setting, and changes only what is different. I can run it again whenever I want.

| Question | Tool |
| :--- | :--- |
| Does the VM exist, and with how much CPU, memory and disk? | OpenTofu |
| Can I log in the first time? | cloud-init |
| Is SSH hardened, is the firewall on, which Docker version is installed? | Ansible |

At work, both tools read the same `vms.yaml`, so an IP address is written down once.

The next post picks up here: [Ansible for Beginners](/blog/2026/ansible-first-playbook-ubuntu-server) takes a fresh VM like `lab` and turns it into a server that is ready for work.
