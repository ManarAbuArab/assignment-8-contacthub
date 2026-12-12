
'use strict';

const STORAGE_KEY = 'contactHubContacts';
const DEFAULT_CONTACTS = [
  {
    id: 'contact-1', name: 'Alyssa Larsen', phone: '01050079305',
    email: 'hevufohejy@mailinator.com', address: 'Possimus veniam co',
    group: 'other', notes: '', photo: '', favorite: false, emergency: false
  },
  {
    id: 'contact-2', name: 'Uta Salas', phone: '01050079307',
    email: 'damuluvuca@mailinator.com', address: 'Architecto omnis qui',
    group: 'family', notes: '', photo: '', favorite: true, emergency: true
  }
];

let contacts = loadContacts();
let editingId = null;
let selectedPhoto = '';

const $ = (selector) => document.querySelector(selector);
const elements = {
  form: $('#contactForm'),
  modal: $('#addContactModal'),
  modalTitle: $('#addContactModalLabel'),
  saveButton: $('#saveContactBtn'),
  updateButton: $('#updateContactBtn'),
  name: $('#fullName'),
  phone: $('#phoneNumber'),
  email: $('#emailAddress'),
  address: $('#address'),
  group: $('#group'),
  notes: $('#notes'),
  favorite: $('#isFavorite'),
  emergency: $('#isEmergency'),
  photoInput: $('#photoInput'),
  photoPreview: $('.contact-photo-preview'),
  search: $('#searchInput'),
  contactsList: $('#rowData'),
  favoritesList: $('#favoritesList'),
  emergencyList: $('#emergencyList'),
  total: $('#totalContacts'),
  favoritesCount: $('#favoritesCount'),
  emergencyCount: $('#emergencyCount'),
  contactsCount: $('#contactsCount')
};

const contactModal = bootstrap.Modal.getOrCreateInstance(elements.modal);

function loadContacts() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CONTACTS));
      return [...DEFAULT_CONTACTS];
    }
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_CONTACTS];
  } catch (error) {
    console.error('Could not load contacts:', error);
    return [...DEFAULT_CONTACTS];
  }
}

function saveContacts() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
}

function escapeHTML(value = '') {
  return String(value).replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;'
  })[character]);
}

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

function avatarMarkup(contact, className = 'contact-avatar') {
  if (contact.photo) {
    return `<div class="${className}${contact.favorite ? ' favorite' : ''}${contact.emergency ? ' emergency' : ''}"><img src="${contact.photo}" alt="${escapeHTML(contact.name)}"></div>`;
  }
  return `<div class="${className}${contact.favorite ? ' favorite' : ''}${contact.emergency ? ' emergency' : ''}" style="background:${avatarColor(contact.name)}">${escapeHTML(initials(contact.name))}</div>`;
}

function avatarColor(name) {
  const colors = ['#6366f1', '#3b82f6', '#10b981', '#f97316', '#ec4899', '#8b5cf6', '#0d9488'];
  let total = 0;
  for (const char of name) total += char.charCodeAt(0);
  return colors[total % colors.length];
}

function toInternationalPhone(phone) {
  const cleaned = String(phone || '').replace(/[^\d+]/g, '');
  if (cleaned.startsWith('01')) return `+2${cleaned}`;
  if (cleaned.startsWith('0020')) return `+${cleaned.slice(2)}`;
  if (cleaned.startsWith('20')) return `+${cleaned}`;
  return cleaned;
}

function renderContact(contact) {
  const group = contact.group || 'other';
  const groupLabel = group.charAt(0).toUpperCase() + group.slice(1);
  return `
    <div class="col-md-6" data-contact-id="${escapeHTML(contact.id)}">
      <article class="contact-card">
        <div class="contact-header">
          ${avatarMarkup(contact)}
          <div class="contact-info"><h4>${escapeHTML(contact.name)}</h4></div>
        </div>
        <div class="contact-details">
          <div class="contact-detail phone"><i class="fas fa-phone"></i><span>${escapeHTML(contact.phone)}</span></div>
          ${contact.email ? `<div class="contact-detail email"><i class="fas fa-envelope"></i><span>${escapeHTML(contact.email)}</span></div>` : ''}
          ${contact.address ? `<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${escapeHTML(contact.address)}</span></div>` : ''}
        </div>
        <div class="contact-tags">
          <span class="tag ${escapeHTML(group)}">${escapeHTML(groupLabel)}</span>
          ${contact.emergency ? '<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>' : ''}
        </div>
        <div class="contact-actions">
          <a class="contact-action call" title="Call" aria-label="Call ${escapeHTML(contact.name)}" href="tel:${escapeHTML(toInternationalPhone(contact.phone))}"><i class="fas fa-phone"></i></a>
          ${contact.email ? `<a class="contact-action email" title="Email" aria-label="Email ${escapeHTML(contact.name)}" href="mailto:${escapeHTML(contact.email)}"><i class="fas fa-envelope"></i></a>` : ''}
          <button type="button" class="contact-action favorite ${contact.favorite ? 'active' : ''}" data-action="favorite" title="${contact.favorite ? 'Remove from favorites' : 'Add to favorites'}"><i class="${contact.favorite ? 'fas' : 'far'} fa-star"></i></button>
          <button type="button" class="contact-action emergency ${contact.emergency ? 'active' : ''}" data-action="emergency" title="${contact.emergency ? 'Remove emergency' : 'Mark as emergency'}"><i class="${contact.emergency ? 'fas' : 'far'} fa-heart"></i></button>
          <button type="button" class="contact-action" data-action="edit" title="Edit"><i class="fas fa-edit"></i></button>
          <button type="button" class="contact-action delete" data-action="delete" title="Delete"><i class="fas fa-trash"></i></button>
        </div>
      </article>
    </div>`;
}

function renderSidebarContact(contact, type) {
  const callClass = type === 'favorite' ? 'favorites-call' : 'emergency-call';
  return `
    <div class="sidebar-contact-card" data-contact-id="${escapeHTML(contact.id)}">
      ${avatarMarkup(contact, 'sidebar-contact-avatar')}
      <div class="sidebar-contact-info">
        <h5>${escapeHTML(contact.name)}</h5>
        <p>${escapeHTML(contact.phone)}</p>
      </div>
      <a class="sidebar-call-btn ${callClass}" href="tel:${escapeHTML(toInternationalPhone(contact.phone))}" title="Call ${escapeHTML(contact.name)}"><i class="fas fa-phone"></i></a>
    </div>`;
}

function renderContacts(list = contacts) {
  elements.contactsList.innerHTML = list.length
    ? list.map(renderContact).join('')
    : '<div class="col-12"><p class="empty-state">No contacts found. Add a contact to get started.</p></div>';

  const favorites = contacts.filter((contact) => contact.favorite);
  const emergency = contacts.filter((contact) => contact.emergency);
  elements.favoritesList.innerHTML = favorites.length
    ? favorites.map((contact) => renderSidebarContact(contact, 'favorite')).join('')
    : '<p class="empty-state">No favorite contacts yet.</p>';
  elements.emergencyList.innerHTML = emergency.length
    ? emergency.map((contact) => renderSidebarContact(contact, 'emergency')).join('')
    : '<p class="empty-state">No emergency contacts yet.</p>';

  elements.total.textContent = contacts.length;
  elements.favoritesCount.textContent = favorites.length;
  elements.emergencyCount.textContent = emergency.length;
  elements.contactsCount.textContent = contacts.length;
}

function showAlert(icon, title, text = '') {
  if (window.Swal) {
    return Swal.fire({ icon, title, text, confirmButtonColor: '#6366f1' });
  }
  window.alert(text ? `${title}\n${text}` : title);
  return Promise.resolve({ isConfirmed: true });
}

function getFormData() {
  return {
    name: elements.name.value.trim(),
    phone: elements.phone.value.trim(),
    email: elements.email.value.trim(),
    address: elements.address.value.trim(),
    group: elements.group.value || 'other',
    notes: elements.notes.value.trim(),
    favorite: elements.favorite.checked,
    emergency: elements.emergency.checked,
    photo: selectedPhoto
  };
}

function getFieldError(field) {
  const value = field.value.trim();

  if (field === elements.name) {
    if (!value) return 'Full name is required';
    if (!/^[\p{L}\s'-]{2,50}$/u.test(value)) {
      return 'Name should contain only letters and spaces (2-50 characters)';
    }
  }

  if (field === elements.phone) {
    if (!value) return 'Phone number is required';
    const normalizedPhone = value.replace(/[\s().-]/g, '');
    const egyptianMobilePattern = /^(?:01[0125]\d{8}|(?:\+20|0020|20)1[0125]\d{8})$/;
    if (!egyptianMobilePattern.test(normalizedPhone)) {
      return 'Please enter a valid Egyptian phone number';
    }
  }

  if (field === elements.email && value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
    return 'Please enter a valid email address';
  }

  return '';
}

function showFieldError(field, message) {
  field.classList.toggle('is-invalid', Boolean(message));
  field.classList.toggle('is-valid', !message && field.value.trim().length > 0);

  let feedback = field.parentElement.querySelector('.field-error');
  if (!feedback) {
    feedback = document.createElement('div');
    feedback.className = 'field-error';
    field.insertAdjacentElement('afterend', feedback);
  }
  feedback.textContent = message;
  feedback.hidden = !message;
}

function validateField(field) {
  const message = getFieldError(field);
  showFieldError(field, message);
  return !message;
}

function validateContact(data) {
  const fields = [elements.name, elements.phone, elements.email];
  const valid = fields.map(validateField).every(Boolean);
  if (!valid) {
    const firstInvalid = fields.find((field) => field.classList.contains('is-invalid'));
    if (firstInvalid) firstInvalid.focus();
  }
  return valid;
}

function resetForm() {
  elements.form.reset();
  [elements.name, elements.phone, elements.email].forEach((field) => {
    field.classList.remove('is-invalid', 'is-valid');
    const feedback = field.parentElement.querySelector('.field-error');
    if (feedback) feedback.remove();
  });
  selectedPhoto = '';
  elements.photoPreview.innerHTML = '<i class="fas fa-user"></i>';
  editingId = null;
  elements.modalTitle.textContent = 'Add New Contact';
  elements.saveButton.classList.remove('d-none');
  elements.updateButton.classList.add('d-none');
  elements.photoInput.value = '';
}

function openAddModal() {
  resetForm();
  contactModal.show();
}

function addContact() {
  const data = getFormData();
  if (!validateContact(data)) return;
  contacts.unshift({ id: `contact-${Date.now()}-${Math.random().toString(16).slice(2)}`, ...data });
  saveContacts();
  renderContacts();
  contactModal.hide();
  resetForm();
  showAlert('success', 'Contact added!', `${data.name} has been added successfully.`);
}

function openEditModal(id) {
  const contact = contacts.find((item) => item.id === id);
  if (!contact) return;
  resetForm();
  editingId = id;
  elements.name.value = contact.name;
  elements.phone.value = contact.phone;
  elements.email.value = contact.email || '';
  elements.address.value = contact.address || '';
  elements.group.value = contact.group || 'other';
  elements.notes.value = contact.notes || '';
  elements.favorite.checked = Boolean(contact.favorite);
  elements.emergency.checked = Boolean(contact.emergency);
  selectedPhoto = contact.photo || '';
  elements.photoPreview.innerHTML = selectedPhoto
    ? `<img src="${selectedPhoto}" alt="Contact photo preview">`
    : '<i class="fas fa-user"></i>';
  elements.modalTitle.textContent = 'Update Contact';
  elements.saveButton.classList.add('d-none');
  elements.updateButton.classList.remove('d-none');
  contactModal.show();
}

function updateContact() {
  const data = getFormData();
  if (!validateContact(data) || !editingId) return;
  contacts = contacts.map((contact) => contact.id === editingId ? { ...contact, ...data } : contact);
  saveContacts();
  renderContacts();
  contactModal.hide();
  resetForm();
  showAlert('success', 'Contact updated!', `${data.name}'s details have been updated.`);
}

async function deleteContact(id) {
  const contact = contacts.find((item) => item.id === id);
  if (!contact) return;
  let result;
  if (window.Swal) {
    result = await Swal.fire({
      title: 'Delete contact?',
      text: `Are you sure you want to delete ${contact.name}? This action cannot be undone.`,
      icon: 'warning', showCancelButton: true,
      confirmButtonColor: '#ef4444', cancelButtonColor: '#718096',
      confirmButtonText: 'Yes, delete', cancelButtonText: 'Cancel'
    });
  } else {
    result = { isConfirmed: window.confirm(`Delete ${contact.name}?`) };
  }
  if (!result.isConfirmed) return;
  contacts = contacts.filter((item) => item.id !== id);
  saveContacts();
  renderContacts();
  showAlert('success', 'Deleted!', 'The contact has been deleted.');
}

function toggleContactFlag(id, flag) {
  contacts = contacts.map((contact) => contact.id === id ? { ...contact, [flag]: !contact[flag] } : contact);
  saveContacts();
  renderContacts(getFilteredContacts());
}

function getFilteredContacts() {
  const query = elements.search.value.trim().toLowerCase();
  if (!query) return contacts;
  return contacts.filter((contact) => [contact.name, contact.phone, contact.email]
    .some((value) => String(value || '').toLowerCase().includes(query)));
}

function handleContactAction(event) {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  const card = button.closest('[data-contact-id]');
  if (!card) return;
  const id = card.dataset.contactId;
  const action = button.dataset.action;
  if (action === 'favorite') toggleContactFlag(id, 'favorite');
  if (action === 'emergency') toggleContactFlag(id, 'emergency');
  if (action === 'edit') openEditModal(id);
  if (action === 'delete') deleteContact(id);
}

function handlePhotoChange(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showAlert('error', 'Invalid file', 'Please choose an image file.');
    event.target.value = '';
    return;
  }
  if (file.size > 2 * 1024 * 1024) {
    showAlert('warning', 'Image is too large', 'Please choose an image smaller than 2 MB.');
    event.target.value = '';
    return;
  }
  const reader = new FileReader();
  reader.onload = () => {
    selectedPhoto = reader.result;
    elements.photoPreview.innerHTML = `<img src="${selectedPhoto}" alt="Contact photo preview">`;
  };
  reader.readAsDataURL(file);
}

$('#addContactBtn').addEventListener('click', openAddModal);
elements.saveButton.addEventListener('click', addContact);
elements.updateButton.addEventListener('click', updateContact);
elements.form.addEventListener('submit', (event) => {
  event.preventDefault();
  editingId ? updateContact() : addContact();
});
elements.search.addEventListener('input', () => renderContacts(getFilteredContacts()));
elements.contactsList.addEventListener('click', handleContactAction);
elements.photoInput.addEventListener('change', handlePhotoChange);

// Validate fields as the user types and when leaving each field.
[elements.name, elements.phone, elements.email].forEach((field) => {
  field.addEventListener('input', () => validateField(field));
  field.addEventListener('blur', () => validateField(field));
});
elements.modal.addEventListener('hidden.bs.modal', resetForm);

renderContacts();
