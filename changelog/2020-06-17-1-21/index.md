---
title: EOSCore 1.21
slug: 1-21
date: 2020-06-17T07:59:34
---

## **General**

- Completely rewritten how **Async Tasks** work, they are no longer queued and will be executed **immediately** instead.
- **Async Actions** have been simplified, replaced OnSuccess/OnFailure with **OnCallback**, also removed **ClientData** parameter
- Added two new functions, “**GetCurrentProductId**” and “**GetCurrentAccountId**“, these will be set nativly by the plugin on successful login

![](./01-8b0d623c2a634472a590ddacf936f8b1.png)

New Async Nodes



![](./02-8854f3e18cde7965c0e2c6974e0af2d6.png)

New nodes

## **Presence**

- The **Presence** interface is now available!

## **P2P**

- The **P2P** interface is now available!

## **Lobby**

- All “**AddNotify**” functions now have a callback function rather than only registering a callback.

## **Achievements**

- All “**AddNotify**” functions now have a callback function rather than only registering a callback.

## **Delegates**

![](./03-before-1.png)

Old Notify Workflow

![](./04-new-2.png)

New **AddNotify** function example

![](./05-1458c832247f3c070d198a2f1de62aaa.png)

The Delegates will also be called after registering a “**AddNotify**” callback
