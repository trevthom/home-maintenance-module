/* Home Maintenance: repeat fields for recurring tasks, confirm before
   deleting, and drag tasks between groups. Screens work without JavaScript;
   the edit form also changes a task's group. */
(function () {
  'use strict';

  var app = document.querySelector('.mnt-app');
  if (!app) {
    return;
  }

  /* Repeat row: show it only when "Recurring" is selected, per form. */
  function syncForm(form) {
    var row = form.querySelector('[data-repeat-row]');
    if (!row) {
      return;
    }
    var checked = form.querySelector('input[name="repeat"]:checked');
    row.hidden = !checked || checked.value !== 'recurring';
  }

  Array.prototype.forEach.call(app.querySelectorAll('form[data-task-form]'), function (form) {
    Array.prototype.forEach.call(
      form.querySelectorAll('input[name="repeat"]'),
      function (input) {
        input.addEventListener('change', function () {
          syncForm(form);
        });
      }
    );
    syncForm(form);
  });

  app.addEventListener('submit', function (event) {
    var form = event.target.closest('form[data-confirm]');
    if (!form) {
      return;
    }
    if (!window.confirm(form.getAttribute('data-confirm') || 'Delete this?')) {
      event.preventDefault();
    }
  });

  /* Drag and drop between groups. */
  var dragged = null;
  var activeSection = null;

  function clearDropState() {
    if (activeSection) {
      activeSection.classList.remove('mnt-group--drop');
      activeSection = null;
    }
  }

  app.addEventListener('dragstart', function (event) {
    var task = event.target.closest ? event.target.closest('.mnt-task') : null;
    if (!task) {
      return;
    }
    // Let buttons, forms and open panels keep their normal behaviour.
    if (event.target.closest('form, details, summary, input, button, textarea, select, a')) {
      event.preventDefault();
      return;
    }
    dragged = task;
    task.classList.add('mnt-task--dragging');
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', task.getAttribute('data-task-id') || '');
    }
  });

  app.addEventListener('dragend', function () {
    if (dragged) {
      dragged.classList.remove('mnt-task--dragging');
    }
    dragged = null;
    clearDropState();
  });

  app.addEventListener('dragover', function (event) {
    if (!dragged) {
      return;
    }
    var section = event.target.closest('.mnt-group[data-drop-group]');
    if (!section) {
      return;
    }
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'move';
    }
    if (activeSection !== section) {
      clearDropState();
      activeSection = section;
      section.classList.add('mnt-group--drop');
    }
  });

  app.addEventListener('dragleave', function (event) {
    if (!activeSection) {
      return;
    }
    if (!event.relatedTarget || !activeSection.contains(event.relatedTarget)) {
      clearDropState();
    }
  });

  app.addEventListener('drop', function (event) {
    var section = event.target.closest('.mnt-group[data-drop-group]');
    if (!dragged || !section) {
      return;
    }
    event.preventDefault();
    var task = dragged;
    var targetGroup = section.getAttribute('data-drop-group') || '';
    var sourceGroup = task.getAttribute('data-group-id') || '';
    clearDropState();
    dragged = null;
    task.classList.remove('mnt-task--dragging');
    if (targetGroup === sourceGroup) {
      return;
    }

    var body = new URLSearchParams();
    body.set('group_id', targetGroup);
    fetch(task.getAttribute('data-move-url'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      credentials: 'same-origin'
    }).then(function (response) {
      if (response.ok) {
        window.location.reload();
      } else {
        window.location.reload();
      }
    }).catch(function () {
      window.location.reload();
    });
  });
})();
