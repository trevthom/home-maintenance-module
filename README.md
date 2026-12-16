# Home Maintenance

A Thompson hub module for the jobs around the house: gutters, filters,
servicing, seasonal checks and the rest of it.

## What it does

- **Groups are optional.** Add groups such as *Outside* or *Kitchen*, or leave a
  task with no group. Tasks without a group appear in the **One-time tasks**
  list at the top of the board. Groups are listed alphabetically.
- **One-time or recurring tasks.** A recurring task stores how often it comes
  back (for example every 1 week, every 3 months or every 1 year) and shows that
  descriptor on the task.
- **Collapsible add forms.** Add a task and Add a group sit above the board and
  start collapsed. A validation error opens the matching form.
- **Click to complete.** A completed recurring task turns grey with a countdown
  of the days until it is due again - for example *in 27 days*. One-time tasks
  turn grey and read *Completed*, and either kind can be reopened.
- **Edit, notes and drag-and-drop.** Every task has an **Edit** panel to change
  its title, repeat schedule, group, due date or notes. Tasks can carry notes,
  shown in a **Notes** section inside the Edit panel. Drag a task onto another
  group to move it, or onto **One-time tasks** to remove it from its group.
- **Overdue at one week.** A task that is seven or more days past due turns red
  and gets an **Overdue** label.

Everything is family-shared. Like the rest of the hub there are no accounts,
sessions or per-user data, and the tailnet is the access boundary.

## Install in the hub

Copy the module files into the hub's `applications/` folder as
`applications/home-maintenance-module/`:

```
applications/home-maintenance-module/
  __init__.py
  app.py
  logic.py
  routes.py
  app.json
  README.md
  templates/home_maintenance/home_maintenance.html
  static/home_maintenance.css
  static/home_maintenance.js
```

The hub discovers any folder with an `app.py` and mounts it automatically. It
drops the packaging suffix when naming a module, so this folder appears on the
homepage as **Home Maintenance** and lives at `/home-maintenance-module`.

To use the shorter `/maintenance` route with the checklist icon and sage
accent, add the matching entry to `config/apps.json`:

```json
{
  "id": "home_maintenance_module",
  "name": "Home Maintenance",
  "enabled": true,
  "route": "/maintenance",
  "icon": "list-checks",
  "description": "The jobs around the house, and when they're next due.",
  "accent": "#6E8A79",
  "order": 2
}
```

A registry entry also sets the card's name if you install this on an older hub
that still displays folder names literally.

## Data

All tables live in the hub's central SQLite database:

- `maintenance_groups` - optional groups.
- `maintenance_tasks` - tasks, their group (or `NULL` when they have no group),
  repeat interval, next due date and completion dates.

`init_app()` creates them idempotently on every startup.

## Behaviour notes

- A new task is due today unless you tick **Set a next due date** and pick
  one. The date field only appears once the checkbox is ticked, and a date
  submitted without the tick is ignored.
- Completing a recurring task early advances from its original due date;
  completing it on time or late advances from today. Completing a weekly task
  on its due date puts it `in 7 days`.
- Reopening a recurring task makes it due now. Reopening a one-time task clears
  its completion.
- A completed recurring task stays visible and grey until its next due date
  arrives, then returns to the normal list.
- Deleting a group keeps its tasks: they move to the One-time tasks list.
- Groups are sorted alphabetically, ignoring case.
- Overdue means seven or more days past the due date and not completed.

## Check

```bash
python -m compileall -q applications/home-maintenance-module
```

Then open the module in the hub: add a group, add a task with no group, add a
recurring task, mark each complete, and check the grey countdown and the
overdue state (a task due more than a week ago).
