---
title: "Ansible for Beginners: Set Up a Fresh Ubuntu Server"
author: "arizmuajianisan"
pubDatetime: 2026-12-25
description: "Write your first Ansible playbook: harden SSH, turn on the firewall and install Docker on a fresh Ubuntu VM, then run it again safely at any time."
featured: false
draft: false
tags:
  - ansible
  - automation
  - deployment
  - linux
# ogImage: "/images/blog/ansible-first-playbook-ubuntu-server/cover.webp"
---

Ansible sets up servers from a text file. You list how the server should look, and Ansible connects over SSH and changes only what is different. This post gives you one playbook that takes a fresh Ubuntu machine and hardens SSH, turns on the firewall and installs Docker.

It continues from [OpenTofu for Beginners](/blog/2026/opentofu-create-kvm-virtual-machine), where one file created a VM called `lab`. That VM boots and lets you log in, and nothing more. You don't need OpenTofu to follow along. Any fresh Ubuntu 24.04 server with SSH access works.

## Why not a shell script

A shell script can install Docker and edit the SSH config. The trouble starts on the second run. A line gets added twice, or a command fails because the user already exists, so you add checks until most of the script is checks.

Ansible modules do that checking for you. You write "this package is installed", not "install this package". If it is already there, nothing happens. This is called idempotence, and it is the main reason I use Ansible: I can run the same playbook again without worrying about what it did last time.

## How Ansible works

There are five words to know:

- **Inventory.** The list of servers.
- **Playbook.** A YAML file that says what those servers should look like.
- **Task.** One item in the playbook, such as "UFW allows SSH".
- **Module.** The code behind a task. `apt` handles packages, `copy` writes files.
- **Handler.** A task that runs only when another task changed something, such as reloading SSH after its config changed.

There is no agent. Ansible runs on your laptop, and the server needs only SSH and Python, which Ubuntu Server already has.

## Set up your first server

### What you need

- A fresh Ubuntu 24.04 server. I use the `lab` VM and its user `ops`, who can use `sudo` without a password. If your user needs one, add `--ask-become-pass` to every `ansible-playbook` command.
- Linux, macOS or WSL on your side. Ansible does not run natively on Windows.
- [uv](https://docs.astral.sh/uv/). Its `uvx` command runs Ansible from a cache, so there is no permanent install.

Log in once with plain SSH first, so your laptop knows the server's host key:

```bash
ssh ops@192.168.122.50
```

### Step 1: List the server

Create an empty folder and save this as `inventory.ini`. Use your own address:

```ini
[servers]
lab ansible_host=192.168.122.50 ansible_user=ops
```

### Step 2: Write the playbook

Save this as `server.yml` in the same folder. If your user is not `ops`, change `AllowUsers` too, or you will lock yourself out:

```yaml
- name: Prepare a fresh Ubuntu server
  hosts: servers
  become: true

  tasks:
    - name: Install the base packages
      ansible.builtin.apt:
        name:
          - unattended-upgrades
          - ufw
          - docker.io
          - docker-compose-v2
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Harden SSH
      ansible.builtin.copy:
        dest: /etc/ssh/sshd_config.d/00-hardening.conf
        content: |
          PasswordAuthentication no
          KbdInteractiveAuthentication no
          PermitRootLogin no
          AllowUsers ops
        owner: root
        group: root
        mode: "0644"
        validate: /usr/sbin/sshd -t -f %s
      notify: Reload SSH

    - name: Allow SSH through the firewall
      community.general.ufw:
        rule: allow
        name: OpenSSH

    - name: Block all other incoming traffic
      community.general.ufw:
        state: enabled
        direction: incoming
        policy: deny

    - name: Limit the size of Docker logs
      ansible.builtin.copy:
        dest: /etc/docker/daemon.json
        content: |
          {
            "log-driver": "json-file",
            "log-opts": { "max-size": "10m", "max-file": "3" }
          }
        owner: root
        group: root
        mode: "0644"
      notify: Restart Docker

  handlers:
    - name: Reload SSH
      ansible.builtin.systemd_service:
        name: ssh
        state: reloaded

    - name: Restart Docker
      ansible.builtin.systemd_service:
        name: docker
        state: restarted
      when: not ansible_check_mode
```

Three details matter here:

- `become: true` runs the tasks with `sudo`.
- `validate` checks the new SSH file before it is put in place. A typo stops the playbook instead of breaking your login.
- SSH is allowed before the firewall is turned on. The other way round, you could lock yourself out.

### Step 3: Do a dry run

```bash
uvx --from ansible-core --with ansible \
  ansible-playbook -i inventory.ini server.yml --check --diff
```

`--check` changes nothing. `--diff` shows the lines that would change in each file. It does the same job as `tofu plan`: you read the change before it happens.

A dry run has limits. On a fresh server Docker is not installed yet, so there is no Docker service to restart, and my first version of this playbook failed there. That is why the last handler has `when: not ansible_check_mode`.

### Step 4: Run it, then run it again

```bash
uvx --from ansible-core --with ansible \
  ansible-playbook -i inventory.ini server.yml
```

The first run ends like this:

```text
lab : ok=8  changed=7  unreachable=0  failed=0
```

Run the same command again:

```text
lab : ok=6  changed=0  unreachable=0  failed=0
```

`changed=0` means the server already matches the file.

### Step 5: Break something

Now see why this is useful. On the server, turn off the firewall and allow root login, as if someone did it during a late-night fix:

```bash
sudo ufw disable
sudo sed -i 's/PermitRootLogin no/PermitRootLogin yes/' /etc/ssh/sshd_config.d/00-hardening.conf
```

Run the playbook with `--diff`. It finds both changes and puts them back:

```diff
 PasswordAuthentication no
 KbdInteractiveAuthentication no
-PermitRootLogin yes
+PermitRootLogin no
 AllowUsers ops
```

The packages and the Docker config were still correct, so Ansible left them alone.

## How I use it at work

One playbook gives all three production VMs the same base. It does what you see above, plus the timezone, the data disk, pinned Docker versions and the monitoring agent.

**OpenTofu and Ansible share one file.** The names and addresses of the VMs are in `vms.yaml`. OpenTofu reads it to build the VMs, and Ansible reads it to find them.

**I try one VM first.** `--limit` runs a playbook on a single server. When that one looks right, I run it on the rest.

**Passwordless sudo goes away.** A new VM needs it for the first run. My playbook sets a real password and removes the passwordless rule as its very last task, and only if a password exists. Removing it earlier would cut off the tasks that come after it.

**It never formats a disk that has something on it.** The playbook looks for an existing filesystem first. If it finds one it doesn't recognize, it stops.

## What I learned the hard way

**A task that always says "changed" is a bug.** One of my tasks downloaded the Ubuntu image and also set the file's owner. libvirt changes that owner every time a VM starts, so the two kept undoing each other. Every run reported a change, even though the image was the same. I removed the owner from the task. If `changed=0` never appears, you stop reading the output, and then you miss the real changes.

**Docker goes around UFW.** The playbook blocks incoming traffic, but a port published with `-p 8080:80` is still open to the network, because Docker writes its own firewall rules. Publish on `127.0.0.1:8080:80` when only the server itself needs the port.

**Pin the Ansible version for real servers.** The commands above use the latest version, which is fine for learning. At work I limit `ansible-core` to a version range, so an update never surprises me in the middle of a job.

## The whole path

| Step | Tool | Result |
| :--- | :--- | :--- |
| 1 | OpenTofu | The VM exists |
| 2 | cloud-init | You can log in |
| 3 | Ansible | The server is ready for work |

If you delete the VM tomorrow, two commands bring it back: `tofu apply`, then `ansible-playbook`. The data is not in those files, so it still needs its own backup. For the same tools on a real production server, read [From Bare Metal to QEMU VMs with OpenTofu and Ansible](/blog/2026/migrate-bare-metal-server-to-qemu-vms-opentofu-ansible).
