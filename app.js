const API_URL = 'https://galeria-backend-6wgq.onrender.com/api/multimedia';

// READ - Cargar y mostrar todos los elementos
async function cargarGaleria() {
  try {
    const res = await fetch(API_URL);
    const elementos = await res.json();
    const galeria = document.getElementById('galeria');
    galeria.innerHTML = '';
    elementos.forEach(el => {
      galeria.innerHTML += `
        <div class='bg-gray-800 rounded-xl p-4 shadow-lg'>
          <img src='${el.imagenUrl}' class='w-full h-48 object-cover rounded-lg mb-3'>
          <h3 class='text-lg font-bold text-indigo-300'>${el.titulo}</h3>
          <p class='text-gray-400 text-sm mb-3'>${el.descripcion || ''}</p>
          <audio controls class='w-full mb-3'>
            <source src='${el.audioUrl}'>
          </audio>
          <div class='flex gap-2'>
            <button onclick='prepararEdicion("${el._id}", "${el.titulo}", "${(el.descripcion || '').replace(/'/g, "\\'")}")'
                    class='flex-1 bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 rounded'>
              ✏️ Editar
            </button>
            <button onclick='eliminar("${el._id}")'
                    class='flex-1 bg-red-600 hover:bg-red-700 text-white font-bold py-2 rounded'>
              🗑️ Eliminar
            </button>
          </div>
        </div>`;
    });
  } catch (err) {
    console.error('Error al cargar:', err);
  }
}

// Manejo del formulario: CREATE o UPDATE según haya un ID activo
document.getElementById('formMultimedia').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('multimediaId').value;

  const formData = new FormData();
  formData.append('titulo', document.getElementById('titulo').value);
  formData.append('descripcion', document.getElementById('descripcion').value);

  const imagenFile = document.getElementById('imagen').files[0];
  const audioFile = document.getElementById('audio').files[0];

  if (id) {
    // UPDATE: la imagen y el audio son opcionales (solo si se quiere reemplazar)
    if (imagenFile) formData.append('imagen', imagenFile);
    if (audioFile) formData.append('audio', audioFile);

    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'PUT', body: formData });
      if (res.ok) {
        alert('¡Elemento actualizado!');
        cancelarEdicion();
        cargarGaleria();
      }
    } catch (err) {
      console.error('Error al actualizar:', err);
    }
  } else {
    // CREATE: imagen y audio son obligatorios
    if (!imagenFile || !audioFile) {
      alert('Para crear un nuevo elemento debes seleccionar imagen y audio.');
      return;
    }
    formData.append('imagen', imagenFile);
    formData.append('audio', audioFile);

    try {
      const res = await fetch(API_URL, { method: 'POST', body: formData });
      if (res.ok) {
        alert('Guardado exitosamente en MongoDB Atlas!');
        e.target.reset();
        cargarGaleria();
      }
    } catch (err) {
      console.error('Error al subir:', err);
    }
  }
});

// Prepara el formulario en modo edición (los archivos se vuelven opcionales)
function prepararEdicion(id, tituloActual, descActual) {
  document.getElementById('multimediaId').value = id;
  document.getElementById('titulo').value = tituloActual;
  document.getElementById('descripcion').value = descActual;
  document.getElementById('imagen').required = false;
  document.getElementById('audio').required = false;
  document.getElementById('notaImagen').textContent = 'Déjalo vacío para conservar la imagen actual.';
  document.getElementById('notaAudio').textContent = 'Déjalo vacío para conservar el audio actual.';
  document.getElementById('tituloFormSeccion').textContent = '✏️ Editar Elemento';
  document.getElementById('btnSubmit').textContent = '✏️ Actualizar';
  document.getElementById('btnCancelar').classList.remove('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Regresa el formulario a modo de creación normal
function cancelarEdicion() {
  document.getElementById('formMultimedia').reset();
  document.getElementById('multimediaId').value = '';
  document.getElementById('imagen').required = true;
  document.getElementById('audio').required = true;
  document.getElementById('notaImagen').textContent = '';
  document.getElementById('notaAudio').textContent = '';
  document.getElementById('tituloFormSeccion').textContent = '➕ Subir Elemento';
  document.getElementById('btnSubmit').textContent = '🚀 Guardar en la Nube';
  document.getElementById('btnCancelar').classList.add('hidden');
}

// DELETE - Eliminar elemento
async function eliminar(id) {
  if (!confirm('¿Seguro que quieres eliminar este elemento?')) return;
  try {
    const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
    if (res.ok) { alert('Eliminado!'); cargarGaleria(); }
  } catch (err) {
    console.error('Error al eliminar:', err);
  }
}

cargarGaleria();