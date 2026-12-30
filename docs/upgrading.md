# Upgrading

Replace the whole folder with the one of the latest [version](https://github.com/brumeforge/design-system/tags), then read what changed.

```sh
rm -r static/brume
cp -r design-system/brume static/
```

`static/brume/VERSION` tells the version that you have. Between two versions, the checksums do not match the files: never copy the folder from `main`.

The address of each file must change too, or browsers keep the old version: see [Production](production.md#change-the-address-with-the-version). If you wrote the version in the addresses by hand, update it.

The [emails](templates/emails.md) that you copied hold your own words: they are not replaced. To get a correction, compare your copy with the new model.

## What a version number means

| Change | Example | What you do |
|---|---|---|
| Last number | 0.31.0 to 0.31.1 | Nothing |
| Middle number, before 1.0 | 0.30.0 to 0.31.0 | Read the [changelog](../CHANGELOG.md). Most of the time, nothing. |
| First number, after 1.0 | 1.4.0 to 2.0.0 | Some HTML must change |

When HTML must change, the changelog shows it before and after.
