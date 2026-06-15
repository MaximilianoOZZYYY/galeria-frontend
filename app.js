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
            <button onclick='editar("${el._id}", "${el.titulo}", "${el.descripcion || " "}")' 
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
 
// CREATE - Subir nuevo elemento
document.getElementById('formMultimedia').addEventListener('submit', async (e) => {
  e.preventDefault();
  const formData = new FormData();
  formData.append('titulo', document.getElementById('titulo').value);
  formData.append('descripcion', document.getElementById('descripcion').value);
  formData.append('imagen', document.getElementById('imagen').files[0]);
  formData.append('audio', document.getElementById('audio').files[0]);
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
});
 
// UPDATE - Editar título y descripción
async function editar(id, tituloActual, descActual) {
  const nuevoTitulo = prompt('Nuevo título:', tituloActual);
  if (!nuevoTitulo) return;
  const nuevaDesc = prompt('Nueva descripción:', descActual);
  try {
    const res = await fetch(`${API_URL}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo: nuevoTitulo, descripcion: nuevaDesc })
    });
    if (res.ok) { alert('Actualizado!'); cargarGaleria(); }
  } catch (err) {
    console.error('Error al editar:', err);
  }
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
