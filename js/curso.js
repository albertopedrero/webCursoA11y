document.addEventListener('DOMContentLoaded', () => {
            // Referencias DOM
            const container = document.getElementById('accessible-carousel');
            const scroller = container.querySelector('.carousel-scroller');
            const slides = container.querySelectorAll('.carousel-slide');
            const btnPrev = container.querySelector('.btn-prev');
            const btnNext = container.querySelector('.btn-next');
            const btnPlayPause = container.querySelector('.btn-play-pause');
            const iconPlayPause = btnPlayPause.querySelector('.icon');
            const indicator = container.querySelector('.slide-indicator');
            const announcer = document.getElementById('carousel-announcer');

            // Configuración inicial
            let isPlaying = true;
            let intervalId;
            const INTERVAL_TIME = 4000; // 4 segundos

            // 1. Respetar preferencias de movimiento del sistema
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                isPlaying = false;
            }

            // --- LÓGICA DE INTERSECTION OBSERVER (EL CEREBRO DEL CARRUSEL) ---
            // Esto detecta qué slide se ve y gestiona el tabindex automáticamente
            
            const observerOptions = {
                root: scroller,
                threshold: 0.6 // Se activa cuando el 60% de la slide es visible
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    const slide = entry.target;
                    
                    if (entry.isIntersecting) {
                        // LA SLIDE ES VISIBLE:
                        // 1. La hacemos navegable por teclado
                        slide.setAttribute('tabindex', '0');
                        
                        // 2. Actualizamos indicador visual (ej: 2 / 3)
                        // Obtenemos el índice basándonos en el array de slides
                        const index = Array.from(slides).indexOf(slide) + 1;
                        indicator.textContent = `${index} / ${slides.length}`;

                        // 3. Anunciamos al lector de pantalla
                        // Usamos el aria-label que ya pusiste en el HTML
                        const label = slide.getAttribute('aria-label');
                        announcer.textContent = `Mostrando diapositiva ${label}`;

                    } else {
                        // LA SLIDE NO ES VISIBLE:
                        // La sacamos del orden de tabulación para que el usuario no se pierda
                        slide.setAttribute('tabindex', '-1');
                    }
                });
            }, observerOptions);

            // Activamos el observador en todas las slides
            slides.forEach(slide => observer.observe(slide));


            // --- LÓGICA DE MOVIMIENTO ---

            const scrollToSlide = (direction) => {
                const slideWidth = scroller.clientWidth;
                const scrollLeft = scroller.scrollLeft;
                const scrollWidth = scroller.scrollWidth;
                
                // Determinamos la nueva posición con lógica circular (loop)
                let newPos;

                if (direction === 'next') {
                    // Si estamos cerca del final, volvemos al principio
                    if (scrollLeft + slideWidth >= scrollWidth - 10) {
                        newPos = 0;
                    } else {
                        newPos = scrollLeft + slideWidth;
                    }
                } else { // prev
                    // Si estamos al principio, vamos al final
                    if (scrollLeft <= 10) {
                        newPos = scrollWidth - slideWidth;
                    } else {
                        newPos = scrollLeft - slideWidth;
                    }
                }

                scroller.scrollTo({
                    left: newPos,
                    behavior: 'smooth'
                });
            };

            // --- LÓGICA DE PLAY / PAUSE ---

            const updatePlayPauseButton = () => {
                if (isPlaying) {
                    iconPlayPause.textContent = '⏸'; // Icono Pausa
                    btnPlayPause.setAttribute('aria-label', 'Pausar rotación automática');
                    btnPlayPause.setAttribute('aria-pressed', 'false');
                } else {
                    iconPlayPause.textContent = '▶'; // Icono Play
                    btnPlayPause.setAttribute('aria-label', 'Iniciar rotación automática');
                    btnPlayPause.setAttribute('aria-pressed', 'true');
                }
            };

            const startAutoplay = () => {
                // Limpiamos cualquier intervalo previo por seguridad
                stopAutoplay();
                // Iniciamos nuevo intervalo
                intervalId = setInterval(() => {
                    scrollToSlide('next');
                }, INTERVAL_TIME);
            };

            const stopAutoplay = () => {
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
            };

            // --- EVENT LISTENERS (INTERACCIONES) ---

            // 1. Botón Play/Pause
            btnPlayPause.addEventListener('click', () => {
                isPlaying = !isPlaying;
                updatePlayPauseButton();
                
                if (isPlaying) {
                    startAutoplay();
                } else {
                    stopAutoplay();
                }
            });

            // 2. Botones de Navegación (Next/Prev)
            // Al hacer click manualmente, reiniciamos el temporizador si está en play
            btnNext.addEventListener('click', () => {
                scrollToSlide('next');
                if (isPlaying) { stopAutoplay(); startAutoplay(); }
            });

            btnPrev.addEventListener('click', () => {
                scrollToSlide('prev');
                if (isPlaying) { stopAutoplay(); startAutoplay(); }
            });

            // 3. INTERACCIÓN SEGURA (ACCESIBILIDAD)
            // Si el usuario entra con el mouse o teclado, PAUSAMOS para que pueda leer.

            const pauseInteraction = () => stopAutoplay();
            
            const resumeInteraction = (e) => {
                // Solo reanudamos si:
                // a) El usuario no le dio al botón de pausa explícitamente (isPlaying es true)
                // b) El foco/mouse realmente salió del contenedor principal
                
                if (!isPlaying) return; // Si estaba pausado manualmente, no hacemos nada

                // Verificamos si el foco sigue dentro del carrusel (para eventos focusout)
                if (e.type === 'focusout' && container.contains(e.relatedTarget)) {
                    return; 
                }

                startAutoplay();
            };

            // Eventos de Ratón
            container.addEventListener('mouseenter', pauseInteraction);
            container.addEventListener('mouseleave', resumeInteraction);

            // Eventos de Teclado (Foco)
            // 'focusin' burbujea, así que detecta foco en cualquier botón o slide
            container.addEventListener('focusin', pauseInteraction);
            container.addEventListener('focusout', resumeInteraction);

            // --- INICIALIZACIÓN ---
            updatePlayPauseButton();
            if (isPlaying) startAutoplay();

            // Poner imágenes de ejemplo si las locales fallan (opcional)
            const imgs = document.querySelectorAll('img');
            imgs.forEach(img => {
                img.onerror = function() {
                    // Si falla la carga de la imagen local, no hacemos nada o ponemos un color
                    this.style.backgroundColor = '#ccc';
                }
            });
        });



/* Validación del formulario */

document.getElementById("btnEnviar").addEventListener("click", function (event) {
    event.preventDefault();

    const resumenErrores = document.getElementById("resumenErrores");
    resumenErrores.innerHTML = ""; 
    resumenErrores.style.display = "none";
  
    const campos = [
      { id: "nombre", validacion: value => value.length >= 8, error: "El nombre de usuario debe tener al menos 8 caracteres." },
      { id: "email", validacion: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), error: "El correo electrónico no es válido." },
      { id: "mensaje", validacion: value => value.length >= 15, error: "El mensaje debe tener al menos 15 caracteres." },

    ];
  
    const errors = [];
    campos.forEach(({ id, validacion, error }) => {
      const campo = document.getElementById(id);
      const mensajeError = document.getElementById(`${id}-error`);
  
      if (!validacion(campo.value)) {
        campo.setAttribute("aria-invalid", "true");
        mensajeError.innerHTML =  error;
        errors.push({ id, message: error });
        console.log(campo)
      } else {
        campo.removeAttribute("aria-invalid");
        mensajeError.textContent = "";
        mensajeError.hidden = true;
      }
    });
  
    if (errors.length > 0) {
      errors.forEach(({ id, message }) => {
        const errorLink = document.createElement("a");
        errorLink.href = "#";
        errorLink.textContent =message;
        errorLink.addEventListener("click", function (event) {
          event.preventDefault();
          const campo = document.getElementById(id);
          campo.focus();
          const mensajeError = document.getElementById(`${id}-error`);
          mensajeError.hidden = false; 
        });
        const errorItem = document.createElement("div");
        errorItem.appendChild(errorLink);
        resumenErrores.appendChild(errorItem);
      });
      resumenErrores.style.display = "block";
      resumenErrores.focus();
    } else {
      alert("Formulario enviado con éxito");
    }
  });
  