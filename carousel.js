const slides = [...document.querySelectorAll("#featured-quizzes > li")];
const [previous, next] = document.querySelectorAll(".carousel .arrow");
let current = 0;

function moveSlide(direction) {
  slides[current].hidden = true;
  current = (current + direction + slides.length) % slides.length;
  slides[current].hidden = false;
}

for (const slide of slides.slice(1)) {
  slide.hidden = true;
}

previous.hidden = false;
next.hidden = false;
previous.addEventListener("click", () => moveSlide(-1));
next.addEventListener("click", () => moveSlide(1));
