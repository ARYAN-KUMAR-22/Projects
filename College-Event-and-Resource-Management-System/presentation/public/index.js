const poster = document.querySelector('.poster');

let slider = document.createElement('div');
slider.classList.add('slider');

let dotsContainer = document.createElement('div');
dotsContainer.classList.add('dots-container');

function createSlide(heading, description, imageUrl) {
  let slide = document.createElement('div');
  slide.classList.add('slide');
  slide.style.backgroundImage = `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url('${imageUrl}')`;
  slide.innerHTML = `
    <div class="slide-content">
      <h2>${heading}</h2>
      <p>${description}</p>
      <a href="./components/login.html" class="btn-primary">Learn More</a>
    </div>`;
  return slide;
}

function createDot() {
  let dot = document.createElement('span');
  dot.classList.add('dot');
  return dot;
}

function addSlide(heading, description, imageUrl) {
  const slide = createSlide(heading, description, imageUrl);
  const dot = createDot();

  dotsContainer.appendChild(dot);
  slider.appendChild(slide);

  if (slider.children.length === 1) {
    slide.classList.add('active');
    dot.classList.add('active');
  }
}

poster.appendChild(slider);
poster.appendChild(dotsContainer);

let currentSlide = 0;

function showSlide(index) {
  const domSlides = document.querySelectorAll('.slide');
  const domDots = document.querySelectorAll('.dot');

  if (domSlides.length === 0) return;

  domSlides.forEach(slide => slide.classList.remove('active'));
  domDots.forEach(dot => dot.classList.remove('active'));

  domSlides[index].classList.add('active');
  domDots[index].classList.add('active');
}

function nextSlide() {
  const domSlides = document.querySelectorAll('.slide');
  if (domSlides.length === 0) return;

  currentSlide = (currentSlide + 1) % domSlides.length;
  showSlide(currentSlide);
}

setInterval(nextSlide, 5000);

const eventsContainer = document.querySelector('.eventCards');

function createEventCard(imageUrl, category, title, date, description) {
  let card = document.createElement('div');
  card.classList.add('eventCard');
  card.innerHTML = `
    <div class="cImage" style="background-image: url('${imageUrl}');">
      <span class="category">${category}</span>
    </div>
    <div class="eInfo">
      <span class="date">${date}</span>
      <h3>${title}</h3>
      <p>${description}</p>
      <a href="./components/login.html" class="learn-more">Register</a>
    </div>
  `;
  return card;
}

function addEventCard(imageUrl, category, title, date, description) {
  const card = createEventCard(imageUrl, category, title, date, description);
  eventsContainer.appendChild(card);
}

// Fetch dynamic live data from database API
fetch('api/get_landing_events.php')
  .then(response => response.json())
  .then(data => {
    // 1. Populate Hero Posters
    if (data.featured && data.featured.length > 0) {
      data.featured.forEach(event => {
        addSlide(event.EventName, event.Description, event.PosterLink);
      });
    } else {
      addSlide("UniEvent Hub", "Welcome to the central nervous system for campus engagement.", "https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?auto=format&fit=crop&w=1600&q=80");
    }

    // 2. Populate Upcoming Cards
    if (data.cards && data.cards.length > 0) {
      data.cards.forEach(event => {
        addEventCard(event.BackgroundLink, event.EventType, event.EventName, event.StartDate, event.Description);
      });
    } else {
      eventsContainer.innerHTML = "<p style='text-align:center; width:100%; color:#555;'>No upcoming events right now. Check back soon!</p>";
    }
  })
  .catch(error => {
    console.error("Failed to load live events:", error);
    addSlide("UniEvent Hub", "Welcome to the central nervous system for campus engagement.", "campusImage.jpg");
  });
