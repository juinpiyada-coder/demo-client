document.addEventListener('DOMContentLoaded', () => {
    
    // --- Dark Mode Setup ---
    const html = document.documentElement;
    const toggleBtn = document.getElementById('dashboardDarkModeToggle');
    
    if (localStorage.getItem('theme') === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }

    if (toggleBtn) {
        toggleBtn.addEventListener('click', () => {
            html.classList.toggle('dark');
            localStorage.setItem('theme', html.classList.contains('dark') ? 'dark' : 'light');
            
            // Re-render charts to update colors
            if (window.visitorsChartInstance) window.visitorsChartInstance.destroy();
            if (window.requestsChartInstance) window.requestsChartInstance.destroy();
            initCharts();
        });
    }


    // --- Mobile Sidebar Toggle ---
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    const openBtn = document.getElementById('openSidebarBtn');
    const closeBtn = document.getElementById('closeSidebarBtn');

    const toggleSidebar = () => {
        const isClosed = sidebar.classList.contains('-translate-x-full');
        if (isClosed) {
            sidebar.classList.remove('-translate-x-full');
            overlay.classList.remove('hidden');
        } else {
            sidebar.classList.add('-translate-x-full');
            overlay.classList.add('hidden');
        }
    };

    if (openBtn) openBtn.addEventListener('click', toggleSidebar);
    if (closeBtn) closeBtn.addEventListener('click', toggleSidebar);
    if (overlay) overlay.addEventListener('click', toggleSidebar);


    // --- Navigation ---
    const sidebarLinks = document.querySelectorAll('.sidebar-link');
    const panels = document.querySelectorAll('.panel-section');
    const pageTitle = document.getElementById('pageTitle');

    sidebarLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Update active link styling
            sidebarLinks.forEach(l => {
                l.classList.remove('text-primary', 'bg-blue-50', 'dark:bg-blue-900/30');
                l.classList.add('text-gray-600', 'dark:text-gray-400');
            });
            link.classList.remove('text-gray-600', 'dark:text-gray-400');
            link.classList.add('text-primary', 'bg-blue-50', 'dark:bg-blue-900/30');

            // Update title
            pageTitle.textContent = link.textContent.trim();

            // Switch panel
            const targetId = link.getAttribute('data-target');
            panels.forEach(panel => {
                if (panel.id === targetId) {
                    panel.classList.remove('hidden');
                } else {
                    panel.classList.add('hidden');
                }
            });

            // Close mobile sidebar on link click
            if (window.innerWidth < 1024 && !sidebar.classList.contains('-translate-x-full')) {
                toggleSidebar();
            }
        });
    });


    // --- Mock Data & LocalStorage Management ---

    const defaultServices = [
        { id: 1, name: 'Sign Board', icon: 'fas fa-sign', desc: 'Custom indoor and outdoor sign boards.' },
        { id: 2, name: 'Flex Banner', icon: 'fas fa-print', desc: 'High-quality flex printing solutions.' },
        { id: 3, name: 'Glow Sign', icon: 'fas fa-lightbulb', desc: 'LED and illuminated sign boards.' }
    ];

    const defaultMessages = [
        { id: 1, name: 'Amit Sharma', service: 'Sign Board', date: '2026-06-15', status: 'New', message: 'Need a quote for a 10x4 shop sign.' },
        { id: 2, name: 'Priya Das', service: 'Flex Banner', date: '2026-06-14', status: 'Contacted', message: 'Urgent banner printing for an event.' },
        { id: 3, name: 'Rahul Enterprise', service: 'ACP Branding', date: '2026-06-12', status: 'Resolved', message: 'Corporate office branding requirements.' }
    ];

    // Initialize mock data if not present
    if (!localStorage.getItem('admin_services')) localStorage.setItem('admin_services', JSON.stringify(defaultServices));
    if (!localStorage.getItem('admin_messages')) localStorage.setItem('admin_messages', JSON.stringify(defaultMessages));
    if (!localStorage.getItem('admin_portfolio')) localStorage.setItem('admin_portfolio', JSON.stringify([]));
    if (!localStorage.getItem('admin_testimonials')) localStorage.setItem('admin_testimonials', JSON.stringify([]));

    // Get Data Helpers
    const getServices = () => JSON.parse(localStorage.getItem('admin_services'));
    const getMessages = () => JSON.parse(localStorage.getItem('admin_messages'));
    const getPortfolio = () => JSON.parse(localStorage.getItem('admin_portfolio'));
    const getTestimonials = () => JSON.parse(localStorage.getItem('admin_testimonials'));

    // --- Rendering Functions ---

    const renderDashboardStats = () => {
        document.getElementById('stat-services').textContent = getServices().length;
        document.getElementById('stat-messages').textContent = getMessages().filter(m => m.status === 'New').length;
        // Mock static numbers for projects and visitors
        document.getElementById('stat-projects').textContent = getPortfolio().length > 0 ? 24 + getPortfolio().length : 24;
        document.getElementById('stat-visitors').textContent = "1,482";
    };

    const renderMessages = () => {
        const messages = getMessages();
        const tbodyDashboard = document.getElementById('recentMessagesTableBody');
        const tbodyFull = document.getElementById('fullMessagesTableBody');
        
        let htmlContent = '';
        messages.slice(0, 5).forEach(msg => {
            const statusColor = msg.status === 'New' ? 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400' : 
                                msg.status === 'Contacted' ? 'text-orange-600 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400' : 
                                'text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400';
            
            htmlContent += `
                <tr class="border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                    <td class="py-3 font-medium">${msg.name}</td>
                    <td class="py-3">${msg.service}</td>
                    <td class="py-3 text-gray-500">${msg.date}</td>
                    <td class="py-3">
                        <span class="px-2 py-1 rounded-full text-xs font-medium ${statusColor}">${msg.status}</span>
                    </td>
                </tr>
            `;
        });
        
        if (tbodyDashboard) tbodyDashboard.innerHTML = htmlContent;

        // Render full table
        let fullHtmlContent = '';
        messages.forEach(msg => {
            fullHtmlContent += `
                <tr class="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                    <td class="py-3 px-6 text-gray-500">${msg.date}</td>
                    <td class="py-3 px-6 font-medium">${msg.name}</td>
                    <td class="py-3 px-6">${msg.service}</td>
                    <td class="py-3 px-6 text-gray-500 truncate max-w-xs">${msg.message}</td>
                    <td class="py-3 px-6 text-right">
                        <button class="text-primary hover:text-blue-700 mx-1"><i class="fas fa-reply"></i></button>
                        <button class="text-red-500 hover:text-red-700 mx-1" onclick="deleteMessage(${msg.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
        if (tbodyFull) tbodyFull.innerHTML = fullHtmlContent;
    };

    const renderServices = () => {
        const services = getServices();
        const tbody = document.getElementById('servicesTableBody');
        
        let htmlContent = '';
        services.forEach(srv => {
            htmlContent += `
                <tr class="hover:bg-gray-50 dark:hover:bg-slate-700/50 transition">
                    <td class="py-3 px-6"><div class="w-10 h-10 rounded-lg bg-blue-50 dark:bg-slate-700 flex items-center justify-center text-primary"><i class="${srv.icon}"></i></div></td>
                    <td class="py-3 px-6 font-medium">${srv.name}</td>
                    <td class="py-3 px-6 text-gray-500">${srv.desc}</td>
                    <td class="py-3 px-6 text-right">
                        <button class="text-red-500 hover:text-red-700" onclick="deleteService(${srv.id})"><i class="fas fa-trash"></i></button>
                    </td>
                </tr>
            `;
        });
        
        if (tbody) tbody.innerHTML = htmlContent;
    };

    const renderPortfolio = () => {
        const portfolio = getPortfolio();
        const grid = document.getElementById('portfolioGrid');
        
        if (portfolio.length === 0) {
            grid.innerHTML = '<div class="col-span-full p-8 text-center text-gray-500 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">No projects added yet.</div>';
            return;
        }

        let htmlContent = '';
        portfolio.forEach(item => {
            htmlContent += `
                <div class="bg-white dark:bg-slate-800 rounded-xl overflow-hidden shadow-sm border border-gray-100 dark:border-slate-700 relative group">
                    <div class="h-48 bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-400">
                        <i class="fas fa-image text-4xl"></i>
                    </div>
                    <div class="p-4">
                        <h4 class="font-bold">${item.title}</h4>
                        <p class="text-sm text-gray-500">${item.category}</p>
                    </div>
                    <button class="absolute top-2 right-2 w-8 h-8 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition shadow-md" onclick="deletePortfolio(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        if (grid) grid.innerHTML = htmlContent;
    };

    const renderTestimonials = () => {
        const testimonials = getTestimonials();
        const grid = document.getElementById('testimonialsGrid');

        if (testimonials.length === 0) {
            grid.innerHTML = '<div class="col-span-full p-8 text-center text-gray-500 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700">No testimonials added yet.</div>';
            return;
        }

        let htmlContent = '';
        testimonials.forEach(item => {
            let stars = '';
            for(let i=0; i<5; i++) {
                stars += `<i class="fas fa-star ${i < item.rating ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}"></i>`;
            }

            htmlContent += `
                <div class="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-slate-700 relative">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="font-bold">${item.name}</h4>
                            <div class="text-sm mt-1">${stars}</div>
                        </div>
                        <button class="text-red-500 hover:text-red-700" onclick="deleteTestimonial(${item.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                    <p class="text-gray-600 dark:text-gray-400 text-sm italic">"${item.review}"</p>
                </div>
            `;
        });
        if (grid) grid.innerHTML = htmlContent;
    }

    // --- Global Deletion Functions (Attached to window for inline onclick) ---
    window.deleteService = (id) => {
        if(confirm('Delete this service?')) {
            let srvs = getServices();
            srvs = srvs.filter(s => s.id !== id);
            localStorage.setItem('admin_services', JSON.stringify(srvs));
            renderServices();
            renderDashboardStats();
        }
    };
    
    window.deleteMessage = (id) => {
        if(confirm('Delete this message?')) {
            let msgs = getMessages();
            msgs = msgs.filter(m => m.id !== id);
            localStorage.setItem('admin_messages', JSON.stringify(msgs));
            renderMessages();
            renderDashboardStats();
        }
    };

    window.deletePortfolio = (id) => {
        if(confirm('Delete this project?')) {
            let port = getPortfolio();
            port = port.filter(p => p.id !== id);
            localStorage.setItem('admin_portfolio', JSON.stringify(port));
            renderPortfolio();
            renderDashboardStats();
        }
    }

    window.deleteTestimonial = (id) => {
        if(confirm('Delete this testimonial?')) {
            let test = getTestimonials();
            test = test.filter(t => t.id !== id);
            localStorage.setItem('admin_testimonials', JSON.stringify(test));
            renderTestimonials();
        }
    }


    // --- Form Handling ---
    
    document.getElementById('formAddService')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = e.target.querySelectorAll('input, textarea');
        const newService = {
            id: Date.now(),
            name: inputs[0].value,
            icon: inputs[1].value,
            desc: inputs[2].value
        };
        const srvs = getServices();
        srvs.push(newService);
        localStorage.setItem('admin_services', JSON.stringify(srvs));
        
        e.target.reset();
        document.getElementById('addServiceModal').classList.add('hidden');
        renderServices();
        renderDashboardStats();
    });

    document.getElementById('formAddPortfolio')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = e.target.querySelectorAll('input, select');
        const newItem = {
            id: Date.now(),
            title: inputs[0].value,
            category: inputs[1].value,
            img: inputs[2].value
        };
        const port = getPortfolio();
        port.push(newItem);
        localStorage.setItem('admin_portfolio', JSON.stringify(port));
        
        e.target.reset();
        document.getElementById('addPortfolioModal').classList.add('hidden');
        renderPortfolio();
        renderDashboardStats();
    });

    document.getElementById('formAddTestimonial')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const inputs = e.target.querySelectorAll('input, textarea');
        const newItem = {
            id: Date.now(),
            name: inputs[0].value,
            rating: parseInt(inputs[1].value),
            review: inputs[2].value
        };
        const test = getTestimonials();
        test.push(newItem);
        localStorage.setItem('admin_testimonials', JSON.stringify(test));
        
        e.target.reset();
        document.getElementById('addTestimonialModal').classList.add('hidden');
        renderTestimonials();
    });


    // --- Initialize Charts ---
    const initCharts = () => {
        const isDark = html.classList.contains('dark');
        const textColor = isDark ? '#cbd5e1' : '#64748b';
        const gridColor = isDark ? '#334155' : '#f1f5f9';

        Chart.defaults.color = textColor;
        Chart.defaults.font.family = "'Outfit', sans-serif";

        const visitorsCtx = document.getElementById('visitorsChart');
        if (visitorsCtx) {
            window.visitorsChartInstance = new Chart(visitorsCtx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Website Visitors',
                        data: [650, 840, 920, 1100, 1350, 1482],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 3,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                    scales: {
                        y: { beginAtZero: true, grid: { color: gridColor } },
                        x: { grid: { display: false } }
                    }
                }
            });
        }

        const requestsCtx = document.getElementById('requestsChart');
        if (requestsCtx) {
            window.requestsChartInstance = new Chart(requestsCtx, {
                type: 'doughnut',
                data: {
                    labels: ['Sign Board', 'Flex Banner', 'Glow Sign', 'ACP Branding'],
                    datasets: [{
                        data: [40, 25, 20, 15],
                        backgroundColor: ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'],
                        borderWidth: 0,
                        hoverOffset: 4
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '75%',
                    plugins: {
                        legend: { position: 'bottom' }
                    }
                }
            });
        }
    };

    // --- Initial Render ---
    renderDashboardStats();
    renderMessages();
    renderServices();
    renderPortfolio();
    renderTestimonials();
    
    // Delay chart init slightly to ensure DOM is ready
    setTimeout(initCharts, 100);
});
