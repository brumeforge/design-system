# List and record

Find one thing among many, read it, change it.

<!-- Also called: CRUD orders table detail edit create search -->

The list leads to the record, the record to its form.

```template
records/index | List
records/index-empty | List, nothing found
records/record | Record
records/edit-refused | Edit, refused
records/new | New
```

## Make it yours

- The [filters](../components/filters.md) stay in the address: the link back to the list finds them again.
- The title of the record is what people call it, not its number. The number comes under it.
- The [side column](../components/split.md) holds what one checks: customer, dates, related orders. The lines and the history are in the main one.
- The same form creates and changes. When it is refused, the [error summary](../components/errors.md) comes first and leads to the field.
- What cannot be undone at once asks for a confirmation in a [dialog](../components/dialog.md).

The picture is a plate by Henri Joseph Redouté, 1817–1824, from the [Cleveland Museum of Art](https://clevelandart.org/art/1943.139), in the public domain (CC0).
