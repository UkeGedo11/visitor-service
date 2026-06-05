/**
 * CLINICA SANTA MARIA - CONTROL DE VISITANTES
 * JS APP CORE
 */

class VisitorApp {
    constructor() {
        this.apiBase = '/api/visitors';
        this.authBase = '/api/auth';
        this.visitors = [];
        this.currentFilter = 'all';
        this.areaChart = null;

        this.initElements();
        this.initEvents();
        this.startClock();
        
        // Control de sesión al iniciar
        this.checkSession();
        
        // Polling para mantener el Dashboard en tiempo real (cada 30 seg, solo si está autenticado)
        setInterval(() => {
            if (localStorage.getItem('santa_maria_session_token')) {
                this.fetchData();
            }
        }, 30000);
    }

    initElements() {
        // Auth elements
        this.loginContainer = document.getElementById('login-container');
        this.appContainer = document.getElementById('app-container');
        this.loginForm = document.getElementById('login-form');
        this.btnLogout = document.getElementById('btn-logout');
        this.userRoleLabel = document.getElementById('user-role-label');

        // Form CRUD
        this.form = document.getElementById('visitor-form');
        this.editForm = document.getElementById('edit-form');
        
        // DOM Tables and Lists
        this.tableBody = document.getElementById('visitors-table-body');
        this.recentList = document.getElementById('recent-visitors-list');
        
        // DOM Stats
        this.statTotal = document.getElementById('stat-total');
        this.statActive = document.getElementById('stat-active');
        this.statCompleted = document.getElementById('stat-completed');
        
        // Navigation and inputs
        this.menuItems = document.querySelectorAll('.menu-item');
        this.sections = document.querySelectorAll('.content-section');
        this.globalSearch = document.getElementById('global-search');
        this.filterTabs = document.querySelectorAll('.filter-tab');
        
        // Modal and Date
        this.editModal = document.getElementById('edit-modal');
        this.dateLabel = document.getElementById('current-date');
    }

    initEvents() {
        // Manejador de Login
        if (this.loginForm) {
            this.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Manejador de Logout
        if (this.btnLogout) {
            this.btnLogout.addEventListener('click', () => this.handleLogout());
        }

        // Navegación lateral
        this.menuItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const target = item.getAttribute('data-target');
                this.showSection(target);
                
                // Actualizar item activo
                this.menuItems.forEach(mi => mi.classList.remove('active'));
                item.classList.add('active');
            });
        });

        // Registro de visitante
        this.form.addEventListener('submit', (e) => this.handleRegister(e));

        // Edición de visitante (Guardar cambios)
        this.editForm.addEventListener('submit', (e) => this.handleUpdate(e));

        // Filtro por estado
        this.filterTabs.forEach(tab => {
            tab.addEventListener('click', () => {
                this.filterTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.currentFilter = tab.getAttribute('data-filter');
                this.renderTable();
            });
        });

        // Búsqueda global interactiva
        this.globalSearch.addEventListener('input', () => {
            this.renderTable();
        });

        // Interactividad de los acordeones del Centro de Ayuda
        const accordionHeaders = document.querySelectorAll('.accordion-header');
        accordionHeaders.forEach(header => {
            header.addEventListener('click', () => {
                const item = header.parentElement;
                
                // Si ya está activo, lo colapsamos. Si no, cerramos los demás y expandimos este.
                const isActive = item.classList.contains('active');
                document.querySelectorAll('.accordion-item').forEach(acc => acc.classList.remove('active'));
                
                if (!isActive) {
                    item.classList.add('active');
                }
            });
        });
    }

    startClock() {
        const updateClock = () => {
            const now = new Date();
            const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
            this.dateLabel.innerText = now.toLocaleDateString('es-ES', options);
        };
        updateClock();
        setInterval(updateClock, 1000);
    }

    // ==========================================================================
    // SECURITY & AUTH FLOW
    // ==========================================================================

    checkSession() {
        const token = localStorage.getItem('santa_maria_session_token');
        const role = localStorage.getItem('santa_maria_session_role');

        if (token) {
            // Usuario autenticado
            this.loginContainer.style.display = 'none';
            this.appContainer.style.display = 'grid';
            if (this.userRoleLabel && role) {
                this.userRoleLabel.innerText = role;
            }
            this.fetchData();
        } else {
            // Forzar login
            this.loginContainer.style.display = 'flex';
            this.appContainer.style.display = 'none';
            if (this.loginForm) this.loginForm.reset();
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        const payload = {
            username: document.getElementById('login-username').value.trim(),
            password: document.getElementById('login-password').value
        };

        try {
            const res = await fetch(`${this.authBase}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || "Usuario o contraseña inválidos");
            }

            // Guardar datos de sesión
            localStorage.setItem('santa_maria_session_token', data.token);
            localStorage.setItem('santa_maria_session_role', data.role);
            
            this.showToast(`¡Bienvenido de nuevo, Rol: ${data.role}!`, "success");
            this.checkSession();
        } catch (error) {
            console.error(error);
            this.showToast(error.message || "Error al iniciar sesión", "danger");
        }
    }

    handleLogout() {
        localStorage.removeItem('santa_maria_session_token');
        localStorage.removeItem('santa_maria_session_role');
        this.showToast("Sesión cerrada correctamente. Hasta luego.", "info");
        this.checkSession();
    }

    showSection(sectionId) {
        this.sections.forEach(sec => {
            sec.classList.remove('active');
            if (sec.id === sectionId) {
                sec.classList.add('active');
            }
        });
        
        // Si se va a la lista, recargamos
        if (sectionId === 'list-section') {
            this.fetchVisitors();
        }
    }

    // ==========================================================================
    // API CALLS
    // ==========================================================================

    async fetchData() {
        await Promise.all([
            this.fetchDashboardStats(),
            this.fetchVisitors()
        ]);
    }

    async fetchDashboardStats() {
        try {
            const res = await fetch(`${this.apiBase}/dashboard`);
            if (!res.ok) throw new Error("Error cargando estadísticas");
            const stats = await res.json();
            
            // Actualizar tarjetas del dashboard
            this.statTotal.innerText = stats.totalToday;
            this.statActive.innerText = stats.activeCount;
            this.statCompleted.innerText = stats.completedToday;
            
            this.renderChart(stats.visitsByArea);
        } catch (error) {
            console.error(error);
            this.showToast("No se pudieron cargar las estadísticas del Dashboard", "danger");
        }
    }

    async fetchVisitors() {
        try {
            const res = await fetch(this.apiBase);
            if (!res.ok) throw new Error("Error obteniendo visitantes");
            this.visitors = await res.json();
            
            // Ordenar por hora de ingreso (más recientes primero)
            this.visitors.sort((a, b) => new Date(b.entryTime) - new Date(a.entryTime));
            
            this.renderTable();
            this.renderRecentList();
        } catch (error) {
            console.error(error);
            this.showToast("No se pudo conectar a la base de datos de visitas", "danger");
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        
        const payload = {
            fullName: document.getElementById('fullName').value.trim(),
            documentNumber: document.getElementById('documentNumber').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim(),
            targetArea: document.getElementById('targetArea').value,
            reason: document.getElementById('reason').value.trim()
        };

        try {
            const res = await fetch(this.apiBase, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Error en el registro");
            
            this.showToast(`¡Ingreso autorizado con éxito para ${payload.fullName}!`, "success");
            this.form.reset();
            
            // Recargar datos y redirigir
            await this.fetchData();
            this.showSection('dashboard-section');
            
            // Ajustar menú activo
            this.menuItems.forEach(mi => {
                mi.classList.remove('active');
                if (mi.getAttribute('data-target') === 'dashboard-section') {
                    mi.classList.add('active');
                }
            });
        } catch (error) {
            console.error(error);
            this.showToast("Error al registrar el ingreso del visitante", "danger");
        }
    }

    async handleCheckout(id, name) {
        try {
            const res = await fetch(`${this.apiBase}/${id}/checkout`, { method: 'PUT' });
            if (!res.ok) throw new Error("Error en checkout");
            
            this.showToast(`Salida registrada con éxito para ${name}`, "info");
            this.fetchData();
        } catch (error) {
            console.error(error);
            this.showToast("Error al registrar la salida del visitante", "danger");
        }
    }

    async handleDelete(id, name) {
        if (!confirm(`¿Está seguro de eliminar el registro de ${name}? Esta acción no se puede deshacer.`)) {
            return;
        }

        try {
            const res = await fetch(`${this.apiBase}/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error("Error eliminando registro");
            
            this.showToast(`Registro de ${name} eliminado correctamente`, "info");
            this.fetchData();
        } catch (error) {
            console.error(error);
            this.showToast("Error al eliminar el registro de visita", "danger");
        }
    }

    async handleUpdate(e) {
        e.preventDefault();
        
        const id = document.getElementById('edit-id').value;
        const payload = {
            fullName: document.getElementById('edit-fullName').value.trim(),
            documentNumber: document.getElementById('edit-documentNumber').value.trim(),
            phoneNumber: document.getElementById('edit-phoneNumber').value.trim(),
            targetArea: document.getElementById('edit-targetArea').value,
            reason: document.getElementById('edit-reason').value.trim()
        };

        try {
            const res = await fetch(`${this.apiBase}/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!res.ok) throw new Error("Error actualizando registro");
            
            this.showToast("Cambios guardados correctamente", "success");
            this.closeEditModal();
            this.fetchData();
        } catch (error) {
            console.error(error);
            this.showToast("Error al actualizar el registro de visita", "danger");
        }
    }

    // ==========================================================================
    // RENDER FUNCTIONS
    // ==========================================================================

    renderTable() {
        const query = this.globalSearch.value.toLowerCase().trim();
        
        // Filtrar
        let filtered = this.visitors.filter(v => {
            const matchFilter = this.currentFilter === 'all' || v.status === this.currentFilter;
            const matchSearch = v.fullName.toLowerCase().includes(query) || v.documentNumber.includes(query);
            return matchFilter && matchSearch;
        });

        if (filtered.length === 0) {
            this.tableBody.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-state">
                        <i class="fa-solid fa-folder-open" style="font-size: 24px; margin-bottom: 10px; display: block; color: var(--text-muted);"></i>
                        No se encontraron registros de visitas que coincidan con la búsqueda.
                    </td>
                </tr>`;
            return;
        }

        this.tableBody.innerHTML = filtered.map(v => {
            const formatTime = (isoString) => {
                if (!isoString) return '<span class="text-muted">—</span>';
                return new Date(isoString).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            };

            const isActivo = v.status === 'ACTIVO';
            const badgeClass = isActivo ? 'badge active' : 'badge completed';
            
            return `
                <tr>
                    <td>
                        <div style="display: flex; flex-direction: column;">
                            <span style="font-weight: 600;">${v.fullName}</span>
                            <span style="font-size: 11px; color: var(--text-muted);">${v.phoneNumber || 'Sin teléfono'}</span>
                        </div>
                    </td>
                    <td><span style="font-family: monospace;">${v.documentNumber}</span></td>
                    <td>
                        <div style="display: flex; flex-direction: column;">
                            <span>${v.targetArea}</span>
                            <span style="font-size: 11px; color: var(--text-muted); max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${v.reason}</span>
                        </div>
                    </td>
                    <td>${formatTime(v.entryTime)}</td>
                    <td>${formatTime(v.exitTime)}</td>
                    <td><span class="${badgeClass}">${v.status}</span></td>
                    <td class="text-right">
                        <div class="action-buttons">
                            ${isActivo ? `
                            <button class="btn-icon btn-checkout" title="Registrar Salida" onclick="app.handleCheckout(${v.id}, '${v.fullName}')">
                                <i class="fa-solid fa-door-closed"></i>
                            </button>` : ''}
                            <button class="btn-icon" title="Editar Registro" onclick="app.openEditModal(${JSON.stringify(v).replace(/"/g, '&quot;')})">
                                <i class="fa-solid fa-pen-to-square"></i>
                            </button>
                            <button class="btn-icon btn-delete" title="Eliminar Registro" onclick="app.handleDelete(${v.id}, '${v.fullName}')">
                                <i class="fa-solid fa-trash-can"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        }).join('');
    }

    renderRecentList() {
        const actives = this.visitors.filter(v => v.status === 'ACTIVO').slice(0, 5);
        
        if (actives.length === 0) {
            this.recentList.innerHTML = `<li class="empty-state">No hay visitantes activos en este momento.</li>`;
            return;
        }

        this.recentList.innerHTML = actives.map(v => {
            const entryStr = new Date(v.entryTime).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
            return `
                <li class="recent-item">
                    <div class="recent-info">
                        <span class="recent-name">${v.fullName}</span>
                        <span class="recent-meta">${v.targetArea}</span>
                    </div>
                    <span style="font-size: 12px; font-weight: 500; color: var(--primary);">
                        <i class="fa-regular fa-clock"></i> ${entryStr}
                    </span>
                </li>
            `;
        }).join('');
    }

    renderChart(visitsByArea) {
        const labels = Object.keys(visitsByArea || {});
        const data = Object.values(visitsByArea || {});

        const canvas = document.getElementById('areaChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');

        if (this.areaChart) {
            this.areaChart.destroy();
        }

        if (labels.length === 0) {
            this.areaChart = new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Sin visitas hoy'],
                    datasets: [{
                        data: [1],
                        backgroundColor: ['rgba(255, 255, 255, 0.05)'],
                        borderColor: ['rgba(255, 255, 255, 0.1)'],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: true, position: 'bottom', labels: { color: '#9CA3AF', font: { family: 'Outfit' } } }
                    }
                }
            });
            return;
        }

        const backgroundColors = [
            'rgba(6, 182, 212, 0.75)',   /* Cian */
            'rgba(16, 185, 129, 0.75)',  /* Emerald */
            'rgba(245, 158, 11, 0.75)',  /* Amber */
            'rgba(239, 68, 68, 0.75)',   /* Rose */
            'rgba(139, 92, 246, 0.75)',  /* Violet */
            'rgba(236, 72, 153, 0.75)'   /* Pink */
        ];

        const borderColors = [
            '#06B6D4', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'
        ];

        this.areaChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Visitas hoy',
                    data: data,
                    backgroundColor: backgroundColors.slice(0, labels.length),
                    borderColor: borderColors.slice(0, labels.length),
                    borderWidth: 1.5,
                    hoverOffset: 12
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: {
                        display: true,
                        position: 'bottom',
                        labels: {
                            color: '#F3F4F6',
                            font: { family: 'Outfit', size: 12, weight: '500' },
                            padding: 15
                        }
                    }
                }
            }
        });
    }

    // ==========================================================================
    // UTILITY METHODS (TOASTS & MODALS)
    // ==========================================================================

    openEditModal(visitor) {
        document.getElementById('edit-id').value = visitor.id;
        document.getElementById('edit-fullName').value = visitor.fullName;
        document.getElementById('edit-documentNumber').value = visitor.documentNumber;
        document.getElementById('edit-phoneNumber').value = visitor.phoneNumber || '';
        document.getElementById('edit-targetArea').value = visitor.targetArea;
        document.getElementById('edit-reason').value = visitor.reason;
        
        this.editModal.classList.add('active');
    }

    closeEditModal() {
        this.editModal.classList.remove('active');
        this.editForm.reset();
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let icon = 'fa-circle-info';
        if (type === 'success') icon = 'fa-circle-check';
        if (type === 'danger') icon = 'fa-circle-exclamation';
        
        toast.innerHTML = `
            <i class="fa-solid ${icon}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'fadeIn 0.3s reverse ease-out';
            toast.addEventListener('animationend', () => toast.remove());
        }, 3500);
    }
}

// Iniciar aplicación global
const app = new VisitorApp();
window.app = app;
