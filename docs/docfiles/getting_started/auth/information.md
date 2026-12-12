---
sidebar_position: 1
---

# Information

:::danger NOTE
The EOS SDK requires you to always login before calling **ANY EOS** functionality, the SDK is not going to log you in automatically.
:::

## Choose a login method

- For games using **Online Services (OSSv2)**, use **Online Services Login** to register the local account with OSSv2 Auth. See the [DevTool, device ID and logout Blueprint examples](../../multiplayer/online-services.md#sign-in-with-the-developer-authentication-tool).
- For games using the **Online Subsystem (OSSv1)**, the **Login** node handles the sign-in flow, including creating a Connect user when needed. The authentication guides in this section show the supported methods.
- Use the **EOS SDK async nodes** when your game controls the individual Auth or Connect calls. See [Async Nodes](#async-nodes) below.

### Epic Account? DeviceId? What should I use?
- Use the **DeviceId** authentication method to begin with, it's simple and does not require any user registration or logging in and it supports most online features.

## Login Node
- The login node does not support all Authentication methods, the methods that are supported can be found in the list to the **left in the menu**. (DeviceId, etc.)
- From C++, call `Login()` on the Online Subsystem identity interface, with the login type as a name or a number, see [Online Subsystem Login (C++)](./oss_login.md).

## Async Nodes
### Logging in with an Epic Account 
- [More Information about the Auth Interface](https://dev.epicgames.com/docs/epic-online-services/accounts-and-social/eos-epic-account-services/auth-interface)

![Img](../../../../static/img/1_auth_epic.png)

### Logging in with a DeviceId Account
- [More Information about the Connect Interface](https://dev.epicgames.com/docs/epic-online-services/eos-fundamentals/connect-interface)

![Img](../../../../static/img/2_auth.png)

:::warning IMPORTANT NOTE!
If you're using the **Async Nodes** to authenticate with EOS you'll have to update the games UniqueNetId manually to use the EOSCore Subsystem Features. 
:::

This example is added to the **PlayerController** Begin Play, this will listen for "**Login Status Changed**" from the EOS SDK and once the Login Status has Changed the **Callback** will execute and we can use that to update our Unique Net Id.

![Img](../../../../static/img/listen_status_changed.png)