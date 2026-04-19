/*
  ============================================================
  CINE ACADEMY — payment.html — JavaScript
  Paste this into your web builder's Custom JS field,
  or wrap in <script>...</script> and place before </body>.
  ============================================================
*/

var currentPlan = 'monthly';

function selectPlan(plan) {
  currentPlan = plan;

  var cardMonthly = document.getElementById('card-monthly');
  var cardAnnual  = document.getElementById('card-annual');
  var toggle      = document.getElementById('billing-toggle');
  var saveBadge   = document.getElementById('save-badge');
  var lblMonthly  = document.getElementById('lbl-monthly');
  var lblAnnual   = document.getElementById('lbl-annual');

  if (plan === 'monthly') {
    cardMonthly.classList.add('selected');
    cardMonthly.setAttribute('aria-checked', 'true');
    cardAnnual.classList.remove('selected');
    cardAnnual.setAttribute('aria-checked', 'false');

    toggle.classList.remove('annual');
    toggle.setAttribute('aria-checked', 'false');
    toggle.setAttribute('aria-label', 'Switch to annual billing');

    lblMonthly.style.color = '#F0EBE1';
    lblAnnual.style.color  = '#504B45';
    saveBadge.style.opacity = '0';
  } else {
    cardAnnual.classList.add('selected');
    cardAnnual.setAttribute('aria-checked', 'true');
    cardMonthly.classList.remove('selected');
    cardMonthly.setAttribute('aria-checked', 'false');

    toggle.classList.add('annual');
    toggle.setAttribute('aria-checked', 'true');
    toggle.setAttribute('aria-label', 'Switch to monthly billing');

    lblMonthly.style.color = '#504B45';
    lblAnnual.style.color  = '#F0EBE1';
    saveBadge.style.opacity = '1';
  }
}

function toggleBilling() {
  selectPlan(currentPlan === 'monthly' ? 'annual' : 'monthly');
}

function handleCheckout(plan) {
  if (plan === 'monthly') {
    window.location.href = 'https://buy.stripe.com/5kQ9AS3bz9Of9bvaLG5Ne05';
  } else {
    window.location.href = 'https://buy.stripe.com/eVq28q13r7G7drLf1W5Ne06';
  }
}

/* Responsive: stack cards on mobile */
(function() {
  var grid = document.getElementById('cards-grid');
  function checkWidth() {
    if (window.innerWidth < 640) {
      grid.style.gridTemplateColumns = '1fr';
    } else {
      grid.style.gridTemplateColumns = '1fr 1fr';
    }
  }
  checkWidth();
  window.addEventListener('resize', checkWidth);
})();
