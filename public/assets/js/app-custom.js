document.addEventListener('DOMContentLoaded', function () {
  // ---------- Password Show/Hide Toggle ----------
  document.querySelectorAll('.password-toggle-icon').forEach(function (icon) {
    icon.addEventListener('click', function () {
      var targetId = icon.getAttribute('data-target');
      var input = document.getElementById(targetId);
      if (!input) return;
      if (input.type === 'password') {
        input.type = 'text';
        icon.classList.remove('mdi-eye-outline');
        icon.classList.add('mdi-eye-off-outline');
      } else {
        input.type = 'password';
        icon.classList.remove('mdi-eye-off-outline');
        icon.classList.add('mdi-eye-outline');
      }
    });
  });

  // ---------- Delete Confirmation ----------
  document.querySelectorAll('.js-delete-form').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      if (!confirm('Are you sure you want to delete this item? This action cannot be undone.')) {
        e.preventDefault();
      }
    });
  });

  // ---------- Dependent Dropdown: Category -> Sub Category ----------
  var categorySelect = document.getElementById('categorySelect');
  var subCategorySelect = document.getElementById('subCategorySelect');
  var extraSubCategorySelect = document.getElementById('extraSubCategorySelect');

  function fetchSubCategories(categoryId, selectedId) {
    if (!subCategorySelect) return;
    subCategorySelect.innerHTML = '<option value="">Loading...</option>';
    if (!categoryId) {
      subCategorySelect.innerHTML = '<option value="">Select Sub Category</option>';
      return;
    }
    fetch('/api/sub-categories-by-category/' + categoryId)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        subCategorySelect.innerHTML = '<option value="">Select Sub Category</option>';
        (data.subCategories || []).forEach(function (sc) {
          var opt = document.createElement('option');
          opt.value = sc._id;
          opt.textContent = sc.name;
          if (selectedId && selectedId === sc._id) opt.selected = true;
          subCategorySelect.appendChild(opt);
        });
      })
      .catch(function () {
        subCategorySelect.innerHTML = '<option value="">Unable to load</option>';
      });
  }

  function fetchExtraSubCategories(subCategoryId, selectedId) {
    if (!extraSubCategorySelect) return;
    extraSubCategorySelect.innerHTML = '<option value="">Loading...</option>';
    if (!subCategoryId) {
      extraSubCategorySelect.innerHTML = '<option value="">Select Extra Sub Category</option>';
      return;
    }
    fetch('/api/extra-sub-categories-by-subcategory/' + subCategoryId)
      .then(function (res) { return res.json(); })
      .then(function (data) {
        extraSubCategorySelect.innerHTML = '<option value="">Select Extra Sub Category</option>';
        (data.extraSubCategories || []).forEach(function (esc) {
          var opt = document.createElement('option');
          opt.value = esc._id;
          opt.textContent = esc.name;
          if (selectedId && selectedId === esc._id) opt.selected = true;
          extraSubCategorySelect.appendChild(opt);
        });
      })
      .catch(function () {
        extraSubCategorySelect.innerHTML = '<option value="">Unable to load</option>';
      });
  }

  if (categorySelect) {
    categorySelect.addEventListener('change', function () {
      fetchSubCategories(categorySelect.value, null);
      if (extraSubCategorySelect) extraSubCategorySelect.innerHTML = '<option value="">Select Extra Sub Category</option>';
    });
  }
  if (subCategorySelect) {
    subCategorySelect.addEventListener('change', function () {
      fetchExtraSubCategories(subCategorySelect.value, null);
    });
  }

  // ---------- Image Preview on Upload ----------
  document.querySelectorAll('.js-image-input').forEach(function (input) {
    input.addEventListener('change', function () {
      var previewId = input.getAttribute('data-preview');
      var preview = document.getElementById(previewId);
      if (!preview || !input.files || !input.files[0]) return;
      preview.src = URL.createObjectURL(input.files[0]);
      preview.style.display = 'block';
    });
  });

  // ---------- Remove existing product image checkbox toggle ----------
  document.querySelectorAll('.js-remove-image-checkbox').forEach(function (chk) {
    chk.addEventListener('change', function () {
      var wrapper = chk.closest('.existing-image-item');
      if (wrapper) wrapper.style.opacity = chk.checked ? '0.35' : '1';
    });
  });
});
