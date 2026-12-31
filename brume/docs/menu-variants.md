# Action menu: variants and states

The contract and the rules are in [Action menu](menu.md): read it first.

## Variants and states

**In a table row.** A "⋯" button takes the last cell, always visible. On a narrow screen, it moves to the top right of the block.

**Unavailable action.** It stays in the menu, with its reason in a `<small>`, as on the first row.

```html
<div class="table">
  <table>
    <caption class="visually-hidden">Groups and their actions</caption>
    <thead>
      <tr><th scope="col">Name</th><th scope="col">Created</th><th scope="col" class="table-menu"><span class="visually-hidden">Actions</span></th></tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row"><a href="#example">Administration</a></th>
        <td data-label="Created"><time datetime="2025-01-12">Jan 12, 2025</time></td>
        <td class="table-menu">
          <button class="btn btn-quiet btn-icon" type="button" id="group-admin-open" popovertarget="group-admin" aria-label="Actions on Administration"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#dots"/></svg></button>
          <div class="menu" id="group-admin" popover>
            <ul>
              <li><a href="#example" autofocus><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>Edit the members</a></li>
              <li><button type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Duplicate the group</button></li>
            </ul>
            <ul>
              <li><button class="menu-danger" type="button" aria-disabled="true"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#trash"/></svg>Delete the group<small>Always needed to manage this space</small></button></li>
            </ul>
          </div>
        </td>
      </tr>
      <tr>
        <th scope="row"><a href="#example">Media</a></th>
        <td data-label="Created"><time datetime="2026-06-19">Jun 19, 2026</time></td>
        <td class="table-menu">
          <button class="btn btn-quiet btn-icon" type="button" id="group-media-open" popovertarget="group-media" aria-label="Actions on Media"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#dots"/></svg></button>
          <div class="menu" id="group-media" popover>
            <ul>
              <li><a href="#example" autofocus><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#users-group"/></svg>Edit the members</a></li>
              <li><button type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#copy"/></svg>Duplicate the group</button></li>
            </ul>
            <ul>
              <li><button class="menu-danger" type="button"><svg class="icon" aria-hidden="true"><use href="/static/brume/icons.svg#trash"/></svg>Delete the group</button></li>
            </ul>
          </div>
        </td>
      </tr>
    </tbody>
  </table>
</div>
```
