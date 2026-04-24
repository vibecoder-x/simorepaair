const form = document.querySelector("#serviceForm");
const formError = document.querySelector("#formError");
const successMessage = document.querySelector("#successMessage");
const menuButton = document.querySelector("#menuButton");
const mainNav = document.querySelector("#mainNav");

const fieldLabels = {
  fullName: "الاسم الكامل / Full name",
  phone: "رقم الهاتف / Phone number",
  email: "البريد الإلكتروني / Email",
  address: "العنوان / Address",
  area: "المدينة أو الحي / City or area",
  preferredDate: "التاريخ المناسب / Preferred date",
  preferredTime: "الوقت المناسب / Preferred time",
  description: "وصف المشكل / Problem description",
};

function getCheckedServices(formDataSource) {
  return Array.from(formDataSource.querySelectorAll('input[name="serviceType"]:checked')).map((item) => item.value);
}

function markInvalid(element, invalid) {
  element.classList.toggle("is-invalid", invalid);
  element.setAttribute("aria-invalid", invalid ? "true" : "false");
}

function validateForm(formElement) {
  let firstInvalid = null;
  const requiredFields = Array.from(formElement.querySelectorAll("[required]"));

  requiredFields.forEach((field) => {
    const invalid = !field.value.trim() || !field.checkValidity();
    markInvalid(field, invalid);
    if (invalid && !firstInvalid) firstInvalid = field;
  });

  const email = formElement.elements.email;
  if (email.value.trim() && !email.checkValidity()) {
    markInvalid(email, true);
    firstInvalid = firstInvalid || email;
  } else if (!email.value.trim()) {
    markInvalid(email, false);
  }

  const services = getCheckedServices(formElement);
  if (!services.length) {
    firstInvalid = firstInvalid || formElement.querySelector('input[name="serviceType"]');
  }

  if (firstInvalid) {
    formError.textContent = services.length
      ? "Veuillez remplir les champs obligatoires / المرجو تعمير الخانات الضرورية."
      : "Veuillez choisir au moins un service / المرجو اختيار خدمة واحدة على الأقل.";
    firstInvalid.focus({ preventScroll: false });
    return false;
  }

  formError.textContent = "";
  return true;
}

function buildEmailBody(formElement) {
  const formData = new FormData(formElement);
  const services = getCheckedServices(formElement).join(", ");
  const photo = formElement.elements.photo.files[0];

  const lines = [
    "Nouvelle demande de service SimoRepair",
    "",
    `${fieldLabels.fullName}: ${formData.get("fullName")}`,
    `${fieldLabels.phone}: ${formData.get("phone")}`,
    `${fieldLabels.email}: ${formData.get("email") || "Non fourni"}`,
    `${fieldLabels.address}: ${formData.get("address")}`,
    `${fieldLabels.area}: ${formData.get("area")}`,
    `نوع الخدمة / Service type: ${services}`,
    `${fieldLabels.description}:`,
    `${formData.get("description")}`,
    "",
    `${fieldLabels.preferredDate}: ${formData.get("preferredDate")}`,
    `${fieldLabels.preferredTime}: ${formData.get("preferredTime")}`,
    `صورة / Photo: ${photo ? photo.name : "Non fournie"}`,
  ];

  return lines.join("\n");
}

if (menuButton && mainNav) {
  menuButton.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("is-open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.addEventListener("click", (event) => {
    if (event.target.matches("a")) {
      mainNav.classList.remove("is-open");
      menuButton.setAttribute("aria-expanded", "false");
    }
  });
}

form.addEventListener("input", (event) => {
  if (event.target.matches("input, textarea")) {
    markInvalid(event.target, false);
    formError.textContent = "";
  }
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  successMessage.classList.remove("is-visible");

  if (!validateForm(form)) return;

  const fullName = form.elements.fullName.value.trim();
  const subject = encodeURIComponent(`Demande de service SimoRepair - ${fullName}`);
  const body = encodeURIComponent(buildEmailBody(form));
  const mailtoUrl = `mailto:contact@simorepair.com?subject=${subject}&body=${body}`;

  window.location.href = mailtoUrl;
  successMessage.classList.add("is-visible");
  form.reset();
});
