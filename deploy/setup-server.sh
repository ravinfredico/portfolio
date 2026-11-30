#!/usr/bin/env bash
# One-time setup for a fresh Ubuntu 22.04/24.04 server (Tencent Lighthouse, Hostinger, DigitalOcean ...).
# Run as the default sudo user (on Lighthouse: ubuntu):   sudo bash setup-server.sh
# It: updates the system, turns on automatic security updates, adds 2 GB swap, sets the firewall
# (SSH, HTTP, HTTPS only), adds fail2ban, installs Docker, and (only if you already log in with an SSH key)
# turns off password logins. Safe to run again.
set -euo pipefail

if [ "$(id -u)" -ne 0 ]; then echo "Run with sudo: sudo bash setup-server.sh"; exit 1; fi
USER_NAME="${SUDO_USER:-ubuntu}"
export DEBIAN_FRONTEND=noninteractive

echo "==> System updates"
apt-get update -y
apt-get upgrade -y
apt-get install -y ca-certificates curl git ufw fail2ban unattended-upgrades

echo "==> Automatic security updates"
dpkg-reconfigure -f noninteractive unattended-upgrades

echo "==> Swap (2 GB): gives the 2 GB server room to build the site"
if ! swapon --show | grep -q /swapfile; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
sysctl -w vm.swappiness=10 >/dev/null
grep -q '^vm.swappiness' /etc/sysctl.conf || echo 'vm.swappiness=10' >> /etc/sysctl.conf

echo "==> Firewall: SSH, HTTP, HTTPS"
ufw allow OpenSSH
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 443/udp
ufw --force enable

echo "==> fail2ban (blocks repeated SSH login attempts)"
systemctl enable --now fail2ban

echo "==> Docker (skipped if the image already has Docker and the compose plugin)"
if ! command -v docker >/dev/null || ! docker compose version >/dev/null 2>&1; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  . /etc/os-release
  rm -f /etc/apt/sources.list.d/docker*.list   # an image's own Docker repo entry would clash with this one
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu ${VERSION_CODENAME} stable" > /etc/apt/sources.list.d/docker.list
  apt-get update -y
  apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker
usermod -aG docker "$USER_NAME"

echo "==> SSH"
KEYS="/home/$USER_NAME/.ssh/authorized_keys"
if [ -s "$KEYS" ]; then
  mkdir -p /etc/ssh/sshd_config.d
  printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin no\n' > /etc/ssh/sshd_config.d/99-hardening.conf
  systemctl reload ssh || systemctl reload sshd
  echo "Password logins are now OFF (you log in with your SSH key)."
else
  echo "No SSH key found for $USER_NAME, so password logins stay ON for now."
  echo "Add your key (see deploy/README.md) and run this script again to turn them off."
fi

echo
echo "Done. Log out and back in (so '$USER_NAME' can use docker without sudo), then continue with deploy/README.md."
