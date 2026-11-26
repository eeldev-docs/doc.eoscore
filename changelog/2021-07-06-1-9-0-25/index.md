---
title: EOSCore 1.9.0.25
slug: 1-9-0-25
date: 2021-07-06T21:00:36
---

## **General**

- Fixed a crash related to deleting the wrong allocation on some async callbacks

## **WEB**

- Refactored the web module into separate header and source files
- All **references** to previous WEB functions will be **invalid**, they are now all contained within their own UObject to make it easier to use in the future
- ClientId and ClientSecret is now stored as a data struct
- Collapsed all **RequestAccessToken** parameters to a struct
- New function: **InitiateEpicAuthentication** more info regarding this node will be available later
- Collapsed all **RequestAuthAccessToken** parameters to a struct

![](./01-screenshot-2021-07-06-011637-1.jpg)

![](./02-screenshot-2021-07-06-011738.jpg)



![](./03-screenshot-2021-07-06-012005.jpg)

![](./04-auth.jpg)
