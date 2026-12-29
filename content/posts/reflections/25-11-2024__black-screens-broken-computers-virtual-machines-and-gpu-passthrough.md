---
title: 'Black Screens, Broken Computers, Virtual Machines and GPU Passthrough'
date: 2024-11-25T21:42:46+05:30
lastmod: 2026-12-27T14:49:00+05:30
slug: 'black-screens-broken-computers-virtual-machines-and-gpu-passthrough/'
description: 'How I fixed my broken initramfs and got my computer working again'
image: 'images/gpu.jpg'
caption: 'Photo by Mateus Duraes dos Santos on Unsplash'
categories:
  - reflections
  - featured
tags: 
  - Linux kernel
  - kernelstub
  - initramfs
  - virtual machines
  - gpu passthrough
draft: false
---

While learning about virtual machines, I came across an interesting concept - virtual machine hardening. This practice involves measures to protect virtual machines from threats by:
  - disabling unnecessary features
  - patching
  - user access control
  - network security
  - encryption
  - monitoring

...but you're not interested in virtual machine hardening right now. You're here to read about how I fixed my broken initramfs, why it broke in the first place, and how to avoid making the same mistake I did.

While playing around with my virtual machines, I began to think about other possibilities. You see, usually virtual machines make use of abstractions in the place of real hardware, which is why they are so portable - just install the same hypervisor on another computer and bring along your virtual filesystem (.vhd, .qcow2, etc). But this stuff is slow. Really slow.

> What if my virtual machine behaved more like a 'real' computer?

This is when I learned that hardware passthrough was a thing. With passthrough enabled, the performance of your virtual machine increases drastically, reaching near-native performance.

> What if I want to run GPU-intensive tasks on my VM?

Well, you're in luck. Simply pass your graphics card through to your VM.

**And that is what I attempted - and I was successful.**

Yes, you read that right - I was successful _(at first at least)._ There were still a few improvements that could be made. This is where I made my first grave mistake - talking to ChatGPT.

![one does not simply rtfm](https://i.imgflip.com/2btb0t.jpg)

**PSA:** Blind faith in AI-generated code or content is usually misplaced. Make doubly sure to verify the output content; LLMs are notorious for hallucinating.

### How I did it

Now that you know what went down, let me show you how I did it.

I began by enabling IOMMU. How you enable IOMMU depends on how your system is configured. Since my computer is based on systemd and uses systemd-boot instead of GRUB, the process was a bit more convoluted.

First, I grabbed my GPU's PCI ID.

```bash
lspci -k | grep -E "NVIDIA"
```

> I used the above command to find my GPU and its `vfio-pci.ids`, because my machine, at the time, had a few quirks. There is a better way, you may use the command shown below:

```bash
lspci -nn -d 10de | grep -iE "VGA|3D"
```

Next, I added the following boot options to my kernel.

```bash
kernelstub --add-options "intel_iommu=on iommu=pt vfio-pci.ids=xxxx:yyyy"
```

> Where `xxxx` and `yyyy` are the PCI Vendor ID and the PCI Device ID, respectively. In my case the vendor was NVIDIA. The Vendor ID for NVIDIA is `10de`. 

**Make sure you use the PCI ID/IDs of your own graphics card. I will not be held liable for any loss incurred, especially due to carelessness.**

I then made sure that vfio-pci drivers are loaded into the kernel. There are better ways to do this.

```bash
cd /etc/modprobe.d/
touch vfio.conf
nvim vfio.conf
```

Here are the options I used:

```bash
options vfio-pci ids=xxxx:xxxx
softdep nvidia pre: vfio-pci
```

Finally, I updated my initramfs and rebooted the system.

```bash
update-initramfs -c -k $(uname -r)
reboot -- now
```

> I used `reboot -- now` to reboot my system, however this command is not a standard bash command on most distributions (Inbuilt alias on my Pop!OS install for `shutdown`). You may use `reboot`, `systemctl reboot` or `shutdown -r now`

After adding the GPU to my Linux box, I had GPU passthrough working. Great—end of story then? Not quite.

### Breaking my initramfs

While GPU passthrough worked just fine, this wasn't the most efficient way to do it, and I wanted to streamline my setup - fast. This is where I was tempted by ChatGPT.

At the behest of the LLM I blacklisted all my NVIDIA drivers. Something I would come to regret.

```bash
cd /etc/modprobe.d
touch blacklist-nvidia.conf
nvim blacklist-nvidia.conf
```

Here's my exact configuration at the time:

```bash
blacklist nvidia
blacklist nouveau
```

I then saved the config and rebooted:

```bash
update-initramfs -c -k $(uname -r)
shutdown -r now
```

**Pro tip:** to see what boot options your kernel is using, type the following command.

```bash
kernelstub -v
```

>"_Great. Just great. Now I'm left with a brick._"

I would come to realize later I also needed to prevent the GPU from powering on. Something that ChatGPT wouldn't have possibly known. Additionally, LLMs aren't known for their ability to think. I should have known better.

> There is a PCIe power state known as D3cold—I won't get into the weeds in this article, but essentially it's a near-powered-off state used to save power, which gets tricky when you need a passthrough GPU awake and cleanly reset for a VM.

### Chroot - Entering God Mode

Okay, so I'm left with a brick that won't load my graphics drivers? Fret not. The solution: Chroot. Yes. It's *always* the **chroot.**

Once I was chrooted in, I mounted all the necessary block file systems and immediately got to work.

> Cope and seethe my friend, cope and seethe...
>> I guess, I deserved that. I'll take the L on this one.

Or at least I would like to think so - I spent longer on this than I'm willing to admit.

```bash
mount /dev/nvme0n1p3 /mnt
mount /dev/nvme0n1p1 /mnt/boot/efi

mount --bind /dev /mnt/dev
mount --bind /sys /mnt/sys
mount --bind /proc /mnt/proc
mount --bind /run /mnt/run

mount -t devpts devpts /mnt/dev/pts
mount -t tmpfs none /mnt/tmp
```

After switching to the root filesystem on my operating system, I then deleted the blacklist config and re-ran `update-initramfs`. Voilà!

```bash
cd /etc/modprobe.d
rm blacklist-nvidia.conf
update-initramfs -c -k $(uname -r)
shutdown -r now
```

> Note: `$(uname -r)` inside a chroot checks the live ISO's running kernel, not the one installed on disk. Lucky for me, I'm on an LTS distro with an LTS kernel. I grabbed a matching ISO, though specifying the installed kernel version explicitly is safer if your versions don't match. If this is the case, use the `-k` flag instead in order to make sure you don't generate an incompatible initramfs. You'll need to pass the version of the kernel installed on the mounted system that you've chrooted into.

Find the installed kernel version(s) on your mounted system (from inside the chroot):

```bash
ls -la /boot/vmlinuz-* /lib/modules/
```

Look at the version suffix on `/boot/vmlinuz-<version>` (or the directory name under `/lib/modules/<version>`).

```bash
update-initramfs -c -k <installed-kernel-version>
```

> Note that the `-c` option creates a new initramfs.

Let this be a cautionary tale. You have been warned.

![rtfm](https://i.imgflip.com/4o0mb2.jpg)

If you still wish to proceed, I wish you the best. And for the love of God RTFM!
