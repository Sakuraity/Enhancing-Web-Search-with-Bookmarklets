(function() {
    // Configuration for supported search engines
    const ENGINES = [
        {
            name: 'Google',
            hostname: 'google.com',
            queryParam: 'q',
            url: 'https://www.google.com/search?q=',
            icon: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="feather feather-search"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>' // Generic search icon for now
        },
        {
            name: 'Bing',
            hostname: 'bing.com',
            queryParam: 'q',
            url: 'https://www.bing.com/search?q=',
            icon: 'B'
        },
        {
            name: 'Baidu',
            hostname: 'baidu.com',
            queryParam: 'wd',
            url: 'https://www.baidu.com/s?wd=',
            icon: 'du'
        },
        {
            name: 'DuckDuckGo',
            hostname: 'duckduckgo.com',
            queryParam: 'q',
            url: 'https://duckduckgo.com/?q=',
            icon: 'D'
        },
        {
            name: 'Yandex',
            hostname: 'yandex.com',
            queryParam: 'text',
            url: 'https://yandex.com/search/?text=',
            icon: 'Y'
        },
        {
            name: 'GitHub',
            hostname: 'github.com',
            queryParam: 'q',
            url: 'https://github.com/search?q=',
            icon: 'G'
        }
    ];

    class SearchSwitcher {
        constructor() {
            this.currentUrl = new URL(window.location.href);
            this.query = this.extractQuery();
            
            if (!this.query) {
                // Try prompt if no query found automatically
                this.query = prompt('未能自动检测到搜索词。请输入您想要搜索的内容:', '');
            }
            
            if (this.query) {
                this.renderUI();
            } else {
                console.log('User cancelled or no query provided.');
            }
        }

        extractQuery() {
            // 1. Try to match current hostname with known engines
            for (const engine of ENGINES) {
                if (this.currentUrl.hostname.includes(engine.hostname)) {
                    const params = new URLSearchParams(this.currentUrl.search);
                    if (params.has(engine.queryParam)) {
                        return params.get(engine.queryParam);
                    }
                }
            }

            // 2. Generic fallback: looking for common query params 'q', 'query', 'wd', 'text', 's'
            const commonParams = ['q', 'query', 'wd', 'text', 's'];
            const params = new URLSearchParams(this.currentUrl.search);
            for (const p of commonParams) {
                if (params.has(p)) {
                    return params.get(p);
                }
            }
            
            return null;
        }

        renderUI() {
            // Clean up existing instance if any
            const existing = document.getElementById('search-switcher-overlay');
            if (existing) existing.remove();

            // Create Overlay
            const overlay = document.createElement('div');
            overlay.id = 'search-switcher-overlay';
            Object.assign(overlay.style, {
                position: 'fixed',
                top: '0',
                left: '0',
                width: '100%',
                height: '100%',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                zIndex: '2147483647', // Max z-index
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backdropFilter: 'blur(5px)',
                fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif'
            });

            // Create Container
            const container = document.createElement('div');
            Object.assign(container.style, {
                backgroundColor: 'white',
                borderRadius: '16px',
                padding: '24px',
                width: '90%',
                maxWidth: '500px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.2)',
                display: 'flex',
                flexDirection: 'column',
                gap: '16px',
                animation: 'popIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
            });

            // Add Animation Keyframes
            const styleSheet = document.createElement('style');
            styleSheet.textContent = `
                @keyframes popIn {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .switcher-btn {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px 16px;
                    border: 1px solid #eee;
                    border-radius: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                    background: white;
                    color: #333;
                    text-decoration: none;
                    font-size: 16px;
                }
                .switcher-btn:hover {
                    background: #f5f5f7;
                    transform: translateY(-2px);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
                }
                .switcher-header {
                    font-size: 18px;
                    font-weight: 600;
                    margin-bottom: 8px;
                    color: #1d1d1f;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .switcher-close {
                    cursor: pointer;
                    padding: 4px;
                    border-radius: 50%;
                    background: #eee;
                    border: none;
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 14px;
                    color: #666;
                }
                .switcher-query {
                    font-size: 14px;
                    color: #86868b;
                    margin-bottom: 12px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            `;
            document.head.appendChild(styleSheet);

            // Header
            const header = document.createElement('div');
            header.className = 'switcher-header';
            header.innerHTML = `
                <span>Switch Search Engine</span>
                <button class="switcher-close">✕</button>
            `;
            container.appendChild(header);

            // Query Display
            const queryDisplay = document.createElement('div');
            queryDisplay.className = 'switcher-query';
            queryDisplay.textContent = `Query: "${this.query}"`;
            container.appendChild(queryDisplay);

            // Engine List
            const list = document.createElement('div');
            list.style.display = 'grid';
            list.style.gridTemplateColumns = '1fr 1fr';
            list.style.gap = '12px';

            ENGINES.forEach(engine => {
                const btn = document.createElement('a');
                btn.className = 'switcher-btn';
                btn.href = engine.url + encodeURIComponent(this.query);
                btn.target = '_blank'; // Open in new tab
                btn.innerHTML = `
                    <span style="font-weight:bold;">${engine.icon}</span>
                    <span>${engine.name}</span>
                `;
                
                // Click event to close overlay also?
                // Actually, since it opens in new tab, we might want to keep this open or close it.
                // Let's close it for cleaner UX.
                btn.addEventListener('click', () => {
                   setTimeout(() => overlay.remove(), 100); 
                });

                list.appendChild(btn);
            });
            container.appendChild(list);

            overlay.appendChild(container); // Add container directly to overlay
            
            // Close event: click outside
            overlay.addEventListener('click', (e) => {
                if (e.target === overlay) {
                    overlay.remove();
                }
            });

            // Close event: close button
            header.querySelector('.switcher-close').addEventListener('click', () => {
                overlay.remove();
            });
            
            // Close event: Escape key
            const escListener = (e) => {
                if (e.key === 'Escape') {
                    overlay.remove();
                    document.removeEventListener('keydown', escListener);
                }
            };
            document.addEventListener('keydown', escListener);

            document.body.appendChild(overlay);
        }
    }

    new SearchSwitcher();
})();
