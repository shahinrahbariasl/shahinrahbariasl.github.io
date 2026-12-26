"use strict";
const $ = (id) => document.getElementById(id);

// The order is redelivered to each consumer. Only the billing attempt fails on the first pass.
const consumers = [
  { name: "Inventory", counter: "units", seen: new Set() },
  { name: "Billing", counter: "charges", seen: new Set() },
  { name: "Analytics", counter: "records", seen: new Set() },
];
let attempt = 0;
function deliver(orderId) {
  attempt++;
  const events = [];
  for (const consumer of consumers) {
    let result;
    if (consumer.seen.has(orderId)) result = "duplicate skipped";
    else if (consumer.name === "Billing" && attempt === 1)
      result = "timeout before charge";
    else {
      consumer.seen.add(orderId);
      result = "processed";
    }
    events.push(consumer.name + " · " + result);
    $(consumer.counter).textContent = consumer.seen.size;
  }
  const row = document.createElement("li");
  row.textContent = orderId + " — " + events.join(" / ");
  $("events").append(row);
  if ($("events").childElementCount > 4) {
    $("events").firstElementChild.remove();
    $("events").start = attempt - 3;
  }
  const recovered = attempt > 1;
  document
    .querySelector(".demo")
    .style.setProperty("--billing", recovered ? "var(--teal)" : "#ffb563");
  $("status").textContent = recovered
    ? attempt === 2
      ? "Billing succeeded. Inventory and analytics skipped the duplicate order."
      : "All three services recognized this order. No extra charge or reservation."
    : "Billing timed out. Can you retry without reserving the same item twice?";
  $("replay").textContent = recovered ? "Replay order" : "Retry order";
}
function resetDemo() {
  attempt = 0;
  consumers.forEach((c) => c.seen.clear());
  $("events").replaceChildren();
  $("events").start = 1;
  deliver("Order 1048");
}
$("replay").onclick = () => deliver("Order 1048");
$("reset").onclick = resetDemo;
$("trace").onclick = () => {
  $("log").hidden = !$("log").hidden;
  $("trace").setAttribute("aria-expanded", String(!$("log").hidden));
};
resetDemo();

// Keep all work samples readable when JavaScript is unavailable.
const cases = [...document.querySelectorAll(".casebody article")];
const choices = cases.map((project) => {
  const button = document.createElement("button");
  const organization = document.createElement("span");
  organization.textContent = project.dataset.org;
  button.append(project.dataset.title, organization);
  button.setAttribute("aria-controls", project.id);
  button.onclick = () => {
    showProject(project);
    history.replaceState(null, "", "#" + project.id);
    if (window.innerWidth <= 970) project.scrollIntoView({ block: "start" });
  };
  $("choices").append(button);
  return button;
});
function showProject(project) {
  cases.forEach((item, i) => {
    item.hidden = item !== project;
    choices[i].setAttribute("aria-pressed", String(!item.hidden));
  });
}
function followProject() {
  const project = cases.find((item) => item.id === location.hash.slice(1));
  if (project) {
    showProject(project);
    requestAnimationFrame(() => project.scrollIntoView({ block: "start" }));
  }
}
document.querySelector(".casebody").classList.add("enhanced");
showProject(cases[0]);
followProject();
window.addEventListener("hashchange", followProject);

document.querySelectorAll("[data-service]").forEach((a) => {
  a.onclick = () => {
    $("kind").value = a.dataset.service;
  };
});
function brief() {
  return (
    "Hi Shahin,\n\nI’d like to discuss a project.\n\nProject type: " +
    $("kind").value +
    "\nGoal: " +
    $("goal").value.trim() +
    ($("timing").value.trim()
      ? "\nTiming or constraints: " + $("timing").value.trim()
      : "")
  );
}
// Set to the approved client portal address at launch. Until then the form opens an email draft.
const portal = document.querySelector('meta[name="mfl-portal"]')?.content || "";
if (portal) {
  $("contact").hidden = $("contact").disabled = false;
  $("send").textContent = "Send project brief";
  $("hint").textContent =
    "Your details are used only to reply to this inquiry. You’ll get a confirmation by email.";
}
async function sendBrief() {
  $("send").disabled = true;
  $("hint").textContent = "Sending…";
  try {
    const response = await fetch(portal + "/api/inquiry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: $("person").value,
        email: $("email").value,
        company: $("company").value,
        budget: $("budget").value,
        website: $("website").value,
        kind: $("kind").value,
        goal: $("goal").value,
        timing: $("timing").value,
        source: "engineering",
      }),
    });
    const result = await response.json();
    if (!response.ok) throw Error(result.error);
    $("request").reset();
    $("hint").textContent =
      "Thanks. Your brief was sent and I’ll reply by email.";
    if (/^https:\/\//.test(result.booking || "")) {
      const link = document.createElement("a");
      link.href = result.booking;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.className = "textlink";
      link.textContent = " Book a call ↗";
      $("hint").append(link);
    }
  } catch (error) {
    $("hint").textContent =
      (error instanceof TypeError || !error.message
        ? "Your brief wasn’t sent."
        : error.message) +
      " You can copy it and email shahin.rahbari@gmail.com.";
  } finally {
    $("send").disabled = false;
  }
}
$("goal").oninput = () => $("goal").setCustomValidity("");
function validBrief() {
  $("goal").setCustomValidity(
    $("goal").value.trim() ? "" : "Please describe your project.",
  );
  return $("request").reportValidity();
}
$("request").onsubmit = (e) => {
  e.preventDefault();
  if (!validBrief()) return;
  if (portal) return sendBrief();
  $("hint").textContent =
    "If your email app didn’t open, copy the brief and email shahin.rahbari@gmail.com.";
  location.href =
    "mailto:shahin.rahbari@gmail.com?subject=" +
    encodeURIComponent("Project inquiry · " + $("kind").value) +
    "&body=" +
    encodeURIComponent(brief());
};
$("copy").onclick = async () => {
  if (!validBrief()) return;
  try {
    await navigator.clipboard.writeText(brief());
    $("hint").textContent =
      "Brief copied. You can paste it into an email to shahin.rahbari@gmail.com.";
  } catch {
    let fallback = $("manual");
    if (!fallback) {
      fallback = document.createElement("textarea");
      fallback.id = "manual";
      fallback.setAttribute("aria-label", "Brief to copy");
      fallback.readOnly = true;
      $("request").append(fallback);
    }
    fallback.value = brief();
    fallback.select();
    $("hint").textContent =
      "Copy the selected text and paste it into your email.";
  }
};

const selectedService = new URLSearchParams(location.search).get("service");
if (Array.from($("kind").options).some(option => option.value === selectedService)) {
  $("kind").value = selectedService;
}
