---
title: "홈 서버 구축기 ① 부품 선정부터 Proxmox 원격 접속까지"
description: "11만 원에 구한 NAS 케이스와 집에 남아 있던 하드 디스크로 홈 서버를 꾸리고, 공유기와 Tailscale로 외부 접속을 구성한 과정을 기록한다."
date: "2026-12-14"
category: "Home Server"
subcategory: ""
tags: ["홈 서버", "NAS", "Xeon", "Proxmox", "Tailscale"]
featured: false
draft: false
aiGenerated: true
---

2년 전쯤 홈 서버에 관심이 생겼다. 집에 서버를 한 대 두고 싶다는 생각에 가장 먼저 구매한 부품은 NAS 케이스였다. [알리익스프레스에서 찾은 케이스](https://ko.aliexpress.com/item/1005007329288791.html)를 할인받아 11만 원에 구매했다.

![나무 무늬 전면 패널과 상단 통풍구가 보이는 홈 서버 실물 사진](/assets/nas-case.jpg)

*11만 원에 구입한 NAS 케이스에 부품을 조립한 모습. 위에 올려둔 흰색 장치는 Wi-Fi 연결에 사용하는 ipTIME 무선 랜카드다.*

목표는 최대한 저렴하게 쓸 만한 서버를 만드는 것이었다. 그런데 계속 켜 둘 컴퓨터를 맞추다 보니 부품값만큼이나 전기 요금이 신경 쓰였다. 그렇다고 전력 소모를 줄이겠다고 성능이나 저장 공간까지 너무 많이 포기하고 싶지는 않았다.

그래서 **구매 가격, 소비 전력, 성능, 저장 공간** 네 가지를 기준으로 나머지 부품을 골랐다.

## 메인보드와 CPU를 따로 구매한 이유

메인보드는 MACHINIST의 X79 보드를 골랐다. LGA 2011 소켓에 DDR3 메모리를 사용할 수 있고, M.2 NVMe 슬롯도 있었다.

원래 판매하던 조합은 메인보드에 인텔 제온 E5-2650 v2와 DDR3 16GB 메모리 한 장이 포함된 구성이었다. 나는 여기서 CPU만 빼고 주문했다. 따로 구매한 CPU는 [인텔 제온 E5-2650L v2](https://www.aliexpress.com/item/33051509383.html)다.

두 모델을 나란히 적어 보면 모델명 중간에 **L** 하나가 더 붙어 있다. 내가 고른 쪽은 기본 클럭이 1.7GHz인 저전력 모델이다. 홈 서버에서 여러 작업을 돌릴 만한 성능을 확보하면서 전력 소모도 줄이고 싶어 이 모델을 골랐다.

메모리는 보드에 포함된 16GB 한 장 외에 DDR3 1600 2Rx4 16GB 한 장을 추가로 구매했다.

## 집에 남아 있던 500GB 하드 디스크 활용하기

집에 쓰지 않는 500GB 하드 디스크가 한 장 있었다. 이걸 활용하면 디스크 한 장 값은 아낄 수 있겠다 싶어 같은 용량의 하드 디스크를 한 장만 더 구매했다.

운영체제는 별도의 SSD에 설치하기로 했다. 메인보드의 M.2 슬롯에 삼성전자 PM991 128GB를 장착하고, 하드 디스크 두 장은 데이터 저장용으로 남겨 두었다.

| 부품 | 구성 |
| --- | --- |
| 케이스 | NAS 케이스 (11만 원) |
| 메인보드 | MACHINIST X79 · LGA 2011 |
| CPU | Intel Xeon E5-2650L v2 · 1.7GHz |
| 메모리 | DDR3 16GB × 2장 (구매 기준 32GB) |
| OS용 SSD | 삼성전자 PM991 M.2 NVMe 128GB |
| 데이터용 HDD | 500GB × 2장 (신규 구매 1장, 재사용 1장) |

![구매한 X79 보드와 CPU, 메모리, 운영체제용 SSD 및 데이터용 HDD 구성](/assets/home-server-hardware.svg)

## Proxmox 설치와 외부 접속

서버 운영체제로는 [Proxmox VE](https://www.proxmox.com/en/products/proxmox-virtual-environment/get-started)를 선택했다. 물리 서버는 한 대지만 그 안에 가상 머신을 만들어 용도에 따라 환경을 나눠 쓸 수 있다.

[![Proxmox VE에서 노드와 가상 머신, 자원 사용량을 한눈에 확인하는 데이터센터 요약 화면](https://raw.githubusercontent.com/proxmox/pve-docs/master/images/screenshot/gui-datacenter-summary.png)](https://github.com/proxmox/pve-docs/blob/master/images/screenshot/gui-datacenter-summary.png)

*Proxmox VE 관리 화면 예시 · [Proxmox Server Solutions GmbH 공식 문서](https://github.com/proxmox/pve-docs/blob/master/pve-gui.adoc) · [GNU FDL 1.3 이상](https://github.com/proxmox/pve-docs/blob/master/LICENSE)*

이제 집 밖에서도 서버에 접속할 방법을 정해야 했다. 집에 고정 IP를 쓸 수 있는 1Gbps 회선이 있긴 했지만, 이미 메인 PC에서 그 IP를 사용하고 있었다. 메인 PC의 네트워크 설정은 그대로 두고 홈 서버를 집 공유기 아래에 연결하기로 했다.

![서비스는 공유기의 포트 포워딩으로, Proxmox 관리는 Tailscale을 통해 접속한다.](/assets/home-server-access.svg)

### 외부에서 서비스에 접속할 때

홈 서버는 공유기에서 사설 IP를 받아 NAT 환경에서 동작하도록 구성했다. 외부에서 사용할 서비스는 공유기에 포트 포워딩을 설정했다. 외부에서 공유기의 공인 IP와 지정한 포트로 요청을 보내면 공유기가 집 안에서 해당 서비스를 실행하는 서버로 전달하는 방식이다.

### 내가 서버를 관리할 때

Proxmox는 집 공유기 안쪽에 있고, 공유기는 NAT를 사용한다. 집에서는 노트북으로 Proxmox의 사설 IP에 바로 접속할 수 있지만, 집 밖에서는 같은 주소를 브라우저에 입력해도 우리 집 서버에 연결되지 않는다.

앞에서 서비스를 공개한 방식을 그대로 쓴다면 공유기에 관리용 포트 포워딩을 추가해야 한다. 그러면 집 밖에서 **공유기의 공인 IP와 지정한 포트**로 접속했을 때 공유기가 요청을 내부의 Proxmox 관리 화면으로 전달한다.

그런데 관리 화면은 나만 쓰면 된다. 외부에 관리 포트를 열지 않고도 내 노트북에서 Proxmox에 바로 접속하고 싶었다. 그래서 [Tailscale](https://tailscale.com/docs/how-to/quickstart)을 사용했다.

Tailscale은 서로 다른 네트워크에 있는 기기들을 하나의 가상 사설망으로 연결해 주는 서비스다. 나는 가상 머신이 아닌 [Proxmox 호스트에 Tailscale을 설치](https://tailscale.com/docs/integrations/proxmox)하고 노트북도 같은 Tailscale 네트워크에 연결했다.

이제는 집 밖에서도 노트북에서 **Proxmox에 할당된 Tailscale IP**로 바로 관리 화면을 열 수 있다. 공유기의 공인 IP를 확인하거나 Proxmox 관리용 포트 포워딩을 따로 설정할 필요가 없다.

## 직접 구축한 홈 서버의 Proxmox 관리 화면

집 밖에서도 노트북으로 Tailscale에 연결하고 Proxmox 관리 화면을 열면 집에 있는 서버가 어떻게 돌아가고 있는지 확인할 수 있다. 아래는 내 홈 서버에서 `server1`을 선택하고 `Summary` 탭을 열어 본 모습이다.

[![Proxmox에서 확인한 홈 서버의 가상 머신 목록과 CPU 사용률, 서버 부하, 메모리 사용량 그래프](/assets/home-server-proxmox.png)](/assets/home-server-proxmox.png)

*2026년 12월 14일에 캡처한 홈 서버 관리 화면. 이미지를 누르면 크게 볼 수 있다.*

왼쪽에는 내가 만든 가상 머신 두 대가 보인다. 화면을 캡처할 때는 TrueNAS를 설치한 100번 가상 머신은 꺼 두고 104번만 실행하고 있었다. 오른쪽 그래프를 보면 지난 한 시간 동안 CPU 사용률은 대부분 1% 아래였고, 메모리 사용량은 3.2GiB 정도로 일정했다.

한 가지 더 확인해 볼 부분도 눈에 띄었다. 앞에서 정리한 메모리 구매량은 총 32GB인데, 이 화면에서 Proxmox가 인식한 전체 메모리는 15.54GiB다. 실제 장착 상태와 BIOS에서 인식하는 용량을 확인해 봐야겠다.

처음 부품을 고를 때부터 궁금했던 건 서버를 계속 켜 두면 전기 요금이 얼마나 나올까 하는 점이었다. 이제 CPU와 메모리 사용량은 집 밖에서도 확인할 수 있게 됐다. 다음에는 전력 측정기로 서버 전체의 소비 전력을 재 보고 싶다. 특히 위 화면처럼 가상 머신을 켜 두고 별다른 작업을 하지 않을 때 전기를 얼마나 쓰는지 궁금하다.
