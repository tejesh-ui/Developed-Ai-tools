// Prevent duplicate form submissions while keeping client-side validation working.
document.addEventListener("DOMContentLoaded", function () {
    const forms = document.querySelectorAll("form.prevent-double-submit");

    forms.forEach(function (form) {
        form.addEventListener("submit", function (event) {
            // If jQuery validation is active on this form and the form is invalid, allow retry.
            if (window.jQuery && window.jQuery(form).data("validator") && !window.jQuery(form).valid()) {
                return;
            }

            if (form.dataset.submitted === "true") {
                event.preventDefault();
                return;
            }

            form.dataset.submitted = "true";

            const submitButtons = form.querySelectorAll("button[type='submit'], input[type='submit']");
            setTimeout(function () {
                submitButtons.forEach(function (button) {
                    const submittingText = button.getAttribute("data-submitting-text");
                    if (submittingText) {
                        button.textContent = submittingText;
                    }
                    button.disabled = true;
                });
            }, 0);
        });
    });
});
