# Sign-in

The first page people see, the second step, and what a refusal looks like.

<!-- Also called: login log in authentication two-factor passkey -->

They follow the [sign-in page](../components/sign-in.md) component.

```template
sign-in/index | Sign in
sign-in/index-refused | Sign in, refused
sign-in/code | Second step
```

## Make it yours

- The sentence under the title says what the application is for, in the words of the people who use it.
- Without passkeys, remove the separator and the second button.
- In a single language, remove the button of the languages and its menu.
- An empty field or a wrong address is an error of the form. A wrong password is a [message](../components/message.md): "This email and this password do not match."
- The foot of the page says who opens an account, and who can help.
