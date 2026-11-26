---
title: EOSCore 1.9.0.26
slug: 1-9-0-26
date: 2021-07-07T19:21:54
---

## **GENERAL**

- The **Login** node now has a **Callback** event that will execute once we get a callback from the OSS/EOS Servers

![](./01-update.jpg)

## **Playerdatastorage**

- Fixed “**Write File**” not returning a callback when the specified file was missing
- Fixed a crash in “**Write File**” when file size is 0
