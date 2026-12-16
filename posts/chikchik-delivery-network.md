---
title: ChikChik Delivery 서버 네트워크 구조도
description: Proxmox 관리 경로와 게임 클라이언트의 Account Server 접속 경로를 정리합니다.
date: "2026-12-10"
category: "개발 일지"
subcategory: "ChikChik Delivery"
tags: [Proxmox, Docker, NAT, Tailscale]
draft: false
aiGenerated: true
---

![ChikChik Delivery 서버 네트워크 구조도](assets/chikchik-delivery-network.svg)

## Proxmox 관리 경로

현재 Windows PC에서 직결 랜선으로 Proxmox 호스트을 관리합니다. 외부에서는 맥북이나 PC를 Tailscale 사설 네트워크에 연결해 Proxmox 웹 관리 화면에 접속할 계획입니다.

## 게임 클라이언트 접속 경로

외부 게임 클라이언트는 공인 IP 또는 도메인의 HTTPS 8443으로 접속합니다. LG U+ 공유기는 TCP 8443을 Proxmox 호스트로 포트 전달하고, Proxmox는 DNAT으로 Ubuntu VM의 TCP 8443으로 전달하는 구성입니다.

Ubuntu VM은 내부 브리지 `vmbr1`에 연결됩니다. VM의 Docker에서 Account Server가 HTTPS 8443 요청을 처리하며, PostgreSQL은 내부 통신에 사용합니다.
