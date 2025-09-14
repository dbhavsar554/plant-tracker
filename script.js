// Back to Top button functionality
document.addEventListener('DOMContentLoaded', function() {
  const backToTopBtn = document.getElementById('back-to-top');
  if (backToTopBtn) {
    backToTopBtn.onclick = function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  }
});
function loadPlants() {
  const plants = JSON.parse(localStorage.getItem('plants') || '[]');
  return plants;
}

function savePlants(plants) {
  localStorage.setItem('plants', JSON.stringify(plants));
}

function nextWaterDate(lastWatered, interval) {
  if (!lastWatered) return 'Set after watering';
  const date = new Date(lastWatered);
  date.setDate(date.getDate() + interval);
  return date.toLocaleDateString();
}

function renderPlants() {
  const plants = loadPlants();
  const list = document.getElementById('plants-list');
  list.innerHTML = '';

  if (plants.length === 0) {
    list.innerHTML = '<p>No plants yet. Add some!</p>';
    return;
  }

  plants.forEach((plant, idx) => {
    const card = document.createElement('div');
    card.className = 'plant-card';

    // Show plant image if available
    if (plant.image && plant.image.trim() !== '') {
      const img = document.createElement('img');
      img.src = plant.image;
      img.alt = plant.name;
      img.className = 'plant-image';
      card.appendChild(img);
    }

    const info = document.createElement('div');
    info.className = 'plant-info';
    info.innerHTML = `
      <strong>${plant.name}</strong> (${plant.type})<br>
      Water every <b>${plant.interval}</b> days.<br>
      Last watered: ${plant.lastWatered ? new Date(plant.lastWatered).toLocaleDateString() : 'Never'}<br>
      Next watering: ${nextWaterDate(plant.lastWatered, plant.interval)}
    `;

    const waterBtn = document.createElement('button');
    waterBtn.className = 'water-btn';
    waterBtn.textContent = 'Mark as watered';
    waterBtn.onclick = () => {
      plant.lastWatered = new Date().toISOString();
      plants[idx] = plant;
      savePlants(plants);
      renderPlants();
    };

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.onclick = () => {
      plants.splice(idx, 1);
      savePlants(plants);
      renderPlants();
      renderGalleryImages();
    };

    const editBtn = document.createElement('button');
    editBtn.className = 'edit-btn';
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => {
      showEditForm(idx, plant);
    };

    card.appendChild(info);
    card.appendChild(waterBtn);
    card.appendChild(editBtn);
    card.appendChild(deleteBtn);
    list.appendChild(card);
  });
}

function showEditForm(idx, plant) {
  const list = document.getElementById('plants-list');
  list.innerHTML = '';

  const editCard = document.createElement('div');
  editCard.className = 'plant-card';

  const form = document.createElement('form');
  form.className = 'edit-plant-form';

  form.innerHTML = `
    <label>Name: <input type="text" name="name" value="${plant.name}" required></label><br>
    <label>Type: <input type="text" name="type" value="${plant.type}" required></label><br>
    <label>Interval: <input type="number" name="interval" value="${plant.interval}" min="1" required></label><br>
    <label>Image: <input type="file" name="image" accept=".jpeg,.jpg,.png"></label><br>
    <button type="submit">Save</button>
    <button type="button" id="cancel-edit">Cancel</button>
  `;

  form.onsubmit = function(e) {
    e.preventDefault();
    const plants = loadPlants();
    const name = form.elements['name'].value.trim();
    const type = form.elements['type'].value.trim();
    const interval = parseInt(form.elements['interval'].value);
    const file = form.elements['image'].files[0];

    function updatePlant(imageData) {
      plants[idx] = {
        ...plants[idx],
        name,
        type,
        interval,
        image: imageData !== undefined ? imageData : plants[idx].image
      };
      savePlants(plants);
      renderPlants();
      renderGalleryImages();
    }

    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        updatePlant(event.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      updatePlant();
    }
  };

  form.querySelector('#cancel-edit').onclick = function() {
    renderPlants();
    renderGalleryImages();
  };

  editCard.appendChild(form);
  list.appendChild(editCard);
  }
// ...existing code...

function renderGalleryImages() {
  const plants = loadPlants();
  const gallery = document.querySelector('#image-gallery .gallery');
  if (!gallery) return;
  gallery.innerHTML = '';
  // Get last 3 plants with images
  const images = plants.filter(p => p.image && p.image.trim() !== '').slice(-3).reverse();
  if (images.length === 0) {
    gallery.innerHTML = '<p>No plant images yet.</p>';
    return;
  }
  images.forEach(plant => {
    const img = document.createElement('img');
    img.src = plant.image;
    img.alt = plant.name;
    gallery.appendChild(img);
  });
}

document.addEventListener('DOMContentLoaded', function() {
  renderPlants();
  renderGalleryImages();
  document.getElementById('plant-form').addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('plant-name').value.trim();
    const type = document.getElementById('plant-type').value.trim();
    const interval = parseInt(document.getElementById('water-interval').value);
    const imageInput = document.getElementById('plant-image');
    const file = imageInput && imageInput.files ? imageInput.files[0] : null;

    if (!name || !type || isNaN(interval) || interval < 1) {
      alert('Please enter valid values for all fields.');
      return;
    }

    function addPlant(imageData) {
      const plants = loadPlants();
      plants.push({
        name,
        type,
        interval,
        image: imageData || '',
        lastWatered: null
      });
      savePlants(plants);
      document.getElementById('plant-form').reset();
      renderPlants();
      renderGalleryImages();
    }

    if (file) {
      const reader = new FileReader();
      reader.onload = function(event) {
        addPlant(event.target.result);
      };
      reader.readAsDataURL(file);
    } else {
      addPlant();
    }
  });
});
