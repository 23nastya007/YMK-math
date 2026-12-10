(function applySavedThemeImmediately() {
    try {
        if (localStorage.getItem('theme') === 'dark') {
            document.documentElement.classList.add('dark-theme');
            if (document.body) {
                document.body.classList.add('dark-theme');
            }
        }
    } catch (e) {}
})();

document.addEventListener('DOMContentLoaded', function () {
    const body = document.body;
    try {
        if (localStorage.getItem('theme') === 'dark') {
            document.documentElement.classList.add('dark-theme');
            body.classList.add('dark-theme');
        }
    } catch (e) {}

    // ==========================================
    // 0. ТЕМА И МОБИЛЬНОЕ МЕНЮ
    // ==========================================
    const themeToggle = document.getElementById('theme-toggle');
    const themeIcon = themeToggle ? themeToggle.querySelector('.theme-icon') : null;

    function syncThemeButton(isDark) {
        if (themeIcon) themeIcon.textContent = isDark ? '☀' : '☾';
        if (themeToggle) {
            themeToggle.setAttribute('title', isDark ? 'Включить светлую тему' : 'Включить тёмную тему');
            themeToggle.classList.toggle('active', isDark);
        }
    }

    syncThemeButton(body.classList.contains('dark-theme'));

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            const nextDark = !body.classList.contains('dark-theme');
            body.classList.toggle('dark-theme', nextDark);
            document.documentElement.classList.toggle('dark-theme', nextDark);
            try {
                localStorage.setItem('theme', nextDark ? 'dark' : 'light');
            } catch (e) {}
            syncThemeButton(nextDark);
        });
    }

    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const headerNavWrapper = document.getElementById('header-nav-wrapper');

    function syncMobileMenuIcon() {
        if (!mobileMenuBtn || !headerNavWrapper) return;
        const isOpen = headerNavWrapper.classList.contains('mobile-open');
        mobileMenuBtn.textContent = isOpen ? '✕' : '☰';
        mobileMenuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    }

    if (mobileMenuBtn && headerNavWrapper) {
        mobileMenuBtn.addEventListener('click', function () {
            headerNavWrapper.classList.toggle('mobile-open');
            syncMobileMenuIcon();
        });

        headerNavWrapper.querySelectorAll('a').forEach(function (link) {
            link.addEventListener('click', function () {
                headerNavWrapper.classList.remove('mobile-open');
                syncMobileMenuIcon();
            });
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 900) {
                headerNavWrapper.classList.remove('mobile-open');
                syncMobileMenuIcon();
            }
        });
    }

    // ==========================================
    // 1. АККОРДЕОН НА ГЛАВНОЙ СТРАНИЦЕ
    // ==========================================
    const headers = document.querySelectorAll('.dropdown-header');
    const bodies = document.querySelectorAll('.dropdown-body');

    if (headers.length > 0) {
        headers.forEach(function (header) {
            header.addEventListener('click', function () {
                const currentBody = this.nextElementSibling;
                const isAlreadyOpen = this.classList.contains('active');

                headers.forEach(h => h.classList.remove('active'));
                bodies.forEach(b => {
                    b.style.display = 'none';
                });

                if (!isAlreadyOpen && currentBody) {
                    this.classList.add('active');
                    currentBody.style.display = 'block';
                }
            });
        });
    }

    // ==========================================
    // 2. БОКОВОЕ МЕНЮ, ПОИСК И ОТОБРАЖЕНИЕ КОНТЕНТА
    // ==========================================
    const emptyState = document.getElementById('empty-state');

    function scrollMenuItemIntoView(element, behavior) {
        if (!element) return;
        const scrollContainer = element.closest('.sidebar-list');
        if (!scrollContainer) {
            element.scrollIntoView({ behavior: behavior || 'smooth', block: 'nearest' });
            return;
        }

        const padding = 10;
        const containerRect = scrollContainer.getBoundingClientRect();
        const elemRect = element.getBoundingClientRect();

        const currentTop = elemRect.top - containerRect.top + scrollContainer.scrollTop;
        const currentBottom = elemRect.bottom - containerRect.top + scrollContainer.scrollTop;
        const viewTop = scrollContainer.scrollTop + padding;
        const viewBottom = scrollContainer.scrollTop + scrollContainer.clientHeight - padding;

        let nextScrollTop = scrollContainer.scrollTop;
        if (currentBottom > viewBottom) {
            nextScrollTop = currentBottom - scrollContainer.clientHeight + padding;
        }
        if (currentTop < viewTop) {
            nextScrollTop = Math.min(nextScrollTop, currentTop - padding);
        }

        nextScrollTop = Math.max(0, nextScrollTop);
        if (Math.abs(nextScrollTop - scrollContainer.scrollTop) > 1) {
            scrollContainer.scrollTo({
                top: nextScrollTop,
                behavior: behavior || 'smooth'
            });
        }
    }

    // ==========================================
    // 2.1. ПРОСМОТРЩИК ДОКУМЕНТОВ (DOCX / PDF)
    // ==========================================
    const AUXILIARY_ORDER = ['aux-1', 'aux-2', 'aux-3', 'aux-4', 'aux-5', 'aux-6'];

    const AUXILIARY_DOCS = {
        'aux-1': {
            title: 'Образовательный стандарт',
            file: 'док_умк/Образовательный стандарт.pdf'
        },
        'aux-2': {
            title: 'Учебный план',
            file: null
        },
        'aux-3': {
            title: 'План урока',
            file: 'док_умк/Plan_uroka_DU_s_razdelyayushimi_peremennymi.docx'
        },
        'aux-4': {
            title: 'Учебная программа учреждения образования',
            file: null
        },
        'aux-5': {
            title: 'Календарно-тематический план',
            file: 'док_умк/Календарно-тематический план.pdf'
        },
        'aux-6': {
            title: 'Перечень учебных изданий',
            file: null
        }
    };

    const CONTROL_ORDER = ['control-1', 'control-2', 'control-3'];

    const CONTROL_DOCS = {
        'control-1': {
            title: 'Перечень вопросов для обязательной контрольной работы №1',
            file: null
        },
        'control-2': {
            title: 'Перечень вопросов для обязательной контрольной работы №2',
            file: null
        },
        'control-3': {
            title: 'Перечень теоретических вопросов к экзамену',
            file: null
        }
    };

    const THEORY_SUBTOPIC_DOCS = {
        'theory-1-2': '1 Высшая_математика_Высказывания.docx',
        'theory-1-3': '2 Множества_Факториал_Бином_Ньютона.docx',
        'theory-1-4': '3 Многочлены_Корни_Безу.docx',
        'theory-3-1': '4 Элементарные преобразования матриц.docx',
        'theory-3-2': 'Лекция. Определители матриц.docx',
        'theory-4-1': '5 Векторы в пространстве. Действия над векторами в геометрической форме.docx',
        'theory-4-2': 'Лекция - Прямоугольная декартова система координат в пространстве. Действия над векторами в координатной форме.docx',
        'theory-4-3': 'СКАЛЯРНОЕ ПРОИЗВЕДЕНИЕ ВЕКТОРОВ.docx',
        'theory-5-1': 'Лекция - Уравнение эллипса, гиперболы и параболы.docx',
        'theory-5-2': 'Лекция_Различные формы задания плоскости в пространстве. Угол между плоскостями и расстояние от точки.docx',
        'theory-5-3': 'Лекция Взаимное расположение прямых и плоскостей.pdf',
        'theory-6-1': 'Понятие функции, ее свойства и график.docx',
        'theory-11-2': 'Plan_uroka_DU_s_razdelyayushimi_peremennymi.docx',
        'theory-12-1': 'Числовые ряды.docx',
        'theory-12-2': 'Знакопеременные числовые ряды.docx'
    };

    const PRACTICE_SUBTOPIC_DOCS = {
        'practice-4-1': 'Практическое занятие - Выполнение линейных операций над векторами.docx',
        'practice-4-2': 'Практическая работа - Скалярное произведение векторов.docx',
        'practice-4-3': 'Практическая работа - Векторное произведение векторов.docx',
        'practice-4-4': 'Практическая работа - Смешанное произведение векторов.docx',
        'practice-5-1': 'Практическая_работа_Аналитическая_геометрия.docx',
        'practice-5-2': 'Практическая работа - Кривые второго порядка (эллипс, гипербола, парабола).docx',
        'practice-5-3': 'Практическая работа - Кривые второго порядка (эллипс, гипербола, парабола).docx',
        'practice-5-4': 'Практическая работа - Кривые второго порядка (эллипс, гипербола, парабола).docx',
        'practice-5-5': 'Практическая_работа_Аналитическая_геометрия.docx',
        'practice-5-6': 'Практическая_работа_Аналитическая_геометрия.docx',
        'practice-5-7': 'Практическая_работа_Аналитическая_геометрия.docx',
        'practice-12-2': 'ПЗ 44.docx'
    };

    function getFileBadgeText(filePath) {
        if (!filePath) return 'НЕ ЗАГРУЖЕН';
        const clean = filePath.split('?')[0].split('#')[0];
        const parts = clean.split('.');
        return parts.length > 1 ? parts.pop().toUpperCase() : 'DOCX';
    }

    function getFileBasename(filePath, emptyHint) {
        if (!filePath) return emptyHint || 'файл не добавлен';
        const clean = filePath.split('?')[0].split('#')[0];
        return decodeURIComponent(clean.split('/').pop());
    }

    function isDocxFile(filePath) {
        if (!filePath) return false;
        return filePath.toLowerCase().split('?')[0].split('#')[0].endsWith('.docx');
    }

    function canEmbedInFrame(filePath) {
        if (!filePath) return false;
        const lower = filePath.toLowerCase().split('?')[0].split('#')[0];
        return lower.endsWith('.pdf') || lower.endsWith('.htm') || lower.endsWith('.html') || lower.endsWith('.txt');
    }

    async function loadDocxIntoStage(stageEl, encodedHref, fileName) {
        if (!stageEl || stageEl.dataset.docxLoaded === 'true' || stageEl.dataset.docxLoading === 'true') return;
        stageEl.dataset.docxLoading = 'true';

        if (typeof window.mammoth === 'undefined') {
            stageEl.dataset.docxLoading = 'false';
            stageEl.innerHTML = `
                <div class="doc-viewer-placeholder">
                    <div class="doc-placeholder-icon">📄</div>
                    <div class="doc-placeholder-title">Не подключена библиотека Mammoth.js</div>
                    <div class="doc-placeholder-text">Нажмите «Скачать», чтобы сохранить файл ${fileName}.</div>
                </div>
            `;
            return;
        }

        try {
            const response = await fetch(encodedHref);
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const arrayBuffer = await response.arrayBuffer();
            const result = await window.mammoth.convertToHtml({ arrayBuffer: arrayBuffer });
            stageEl.innerHTML = `<div class="docx-rendered-body">${result.value || '<p>Документ пуст.</p>'}</div>`;
            stageEl.dataset.docxLoaded = 'true';
        } catch (err) {
            stageEl.innerHTML = `
                <div class="doc-viewer-placeholder">
                    <div class="doc-placeholder-icon">📄</div>
                    <div class="doc-placeholder-title">Не удалось загрузить ${fileName}</div>
                    <div class="doc-placeholder-text">Откройте сайт через локальный веб-сервер или нажмите «Скачать».</div>
                </div>
            `;
        } finally {
            stageEl.dataset.docxLoading = 'false';
        }
    }

    function renderDocumentViewer(block, cfg, prevKey, nextKey, index, totalDocs, emptyFolderHint) {
        if (!block) return;

        const hasFile = Boolean(cfg.file);
        const isDocx = isDocxFile(cfg.file);
        const canEmbed = canEmbedInFrame(cfg.file);
        const fileName = getFileBasename(cfg.file, `файл не добавлен в папку «${emptyFolderHint}»`);
        const fileExt = getFileBadgeText(cfg.file);
        const encodedHref = hasFile ? encodeURI(cfg.file) : '#';

        let stageContent = '';
        if (hasFile && isDocx) {
            stageContent = `
                <div class="doc-viewer-placeholder">
                    <div class="doc-placeholder-icon">⏳</div>
                    <div class="doc-placeholder-title">Загрузка документа ${fileName}...</div>
                </div>
            `;
        } else if (hasFile && canEmbed) {
            stageContent = `<iframe class="doc-viewer-frame" src="${encodedHref}#view=FitH" title="${cfg.title}" loading="lazy"></iframe>`;
        } else if (hasFile) {
            stageContent = `
                <div class="doc-viewer-placeholder">
                    <div class="doc-placeholder-icon">📄</div>
                    <div class="doc-placeholder-title">Файл ${fileName}</div>
                    <div class="doc-placeholder-text">Нажмите «Скачать», чтобы открыть документ.</div>
                </div>
            `;
        } else {
            stageContent = `
                <div class="doc-viewer-placeholder">
                    <div class="doc-placeholder-icon">📄</div>
                    <div class="doc-placeholder-title">Документ пока не добавлен</div>
                    <div class="doc-placeholder-text">Поместите файл в папку «${emptyFolderHint}» и укажите его в script.js.</div>
                </div>
            `;
        }

        block.innerHTML = `
            <div class="doc-viewer-header">
                <div class="doc-viewer-meta">
                    <h1 class="doc-viewer-title">${cfg.title}</h1>
                    <div class="doc-viewer-subtitle">
                        <span>Файл: ${fileName}</span>
                        <span class="doc-format-badge">${fileExt}</span>
                    </div>
                </div>
                <div class="doc-viewer-actions">
                    <a class="doc-btn doc-btn-download ${hasFile ? '' : 'is-disabled'}"
                       href="${encodedHref}"
                       ${hasFile ? `download="${fileName}"` : 'aria-disabled="true" tabindex="-1"'}>
                        Скачать документ
                    </a>
                </div>
            </div>

            <div class="doc-viewer-stage" ${hasFile && isDocx ? `data-docx-src="${encodedHref}" data-docx-name="${fileName}"` : ''}>
                ${stageContent}
            </div>

            <div class="doc-viewer-pagination">
                <button type="button" class="doc-page-btn doc-prev-btn" ${prevKey ? `data-nav-target="${prevKey}"` : 'disabled'}>← Предыдущий</button>
                <span class="doc-page-indicator">${index + 1} / ${totalDocs}</span>
                <button type="button" class="doc-page-btn doc-next-btn" ${nextKey ? `data-nav-target="${nextKey}"` : 'disabled'}>Следующий →</button>
            </div>
        `;
    }

    function initAuxiliaryViewers() {
        const totalDocs = AUXILIARY_ORDER.length;
        AUXILIARY_ORDER.forEach(function (key, index) {
            const block = document.getElementById(key);
            if (!block) return;
            const cfg = AUXILIARY_DOCS[key] || {
                title: block.getAttribute('data-doc-title') || 'Документ',
                file: null
            };
            renderDocumentViewer(
                block,
                cfg,
                index > 0 ? AUXILIARY_ORDER[index - 1] : null,
                index < totalDocs - 1 ? AUXILIARY_ORDER[index + 1] : null,
                index,
                totalDocs,
                'док_умк'
            );
        });
    }

    function initControlViewers() {
        const totalDocs = CONTROL_ORDER.length;
        CONTROL_ORDER.forEach(function (key, index) {
            const block = document.getElementById(key);
            if (!block) return;
            const cfg = CONTROL_DOCS[key] || {
                title: block.getAttribute('data-doc-title') || 'Документ',
                file: null
            };
            renderDocumentViewer(
                block,
                cfg,
                index > 0 ? CONTROL_ORDER[index - 1] : null,
                index < totalDocs - 1 ? CONTROL_ORDER[index + 1] : null,
                index,
                totalDocs,
                'док_умк/вопросы'
            );
        });
    }

    function initSubtopicViewers(menuId, containerId, docsMap, folderHint) {
        const menu = document.getElementById(menuId);
        const container = document.getElementById(containerId);
        if (!menu || !container) return;

        const subLinks = Array.from(menu.querySelectorAll('.subtopic-link'));
        const keys = subLinks.map(function (link, idx) {
            const target = link.getAttribute('data-target');
            if (target) return target;
            const href = link.getAttribute('href') || '';
            if (href.startsWith('#') && href.length > 1) return href.slice(1);
            return `doc-${idx + 1}`;
        });

        const totalDocs = keys.length;
        subLinks.forEach(function (link, index) {
            const key = keys[index];
            link.setAttribute('data-target', key);
            if (document.getElementById(key)) return;

            const block = document.createElement('div');
            block.className = 'task-block doc-viewer-block';
            block.id = key;
            block.setAttribute('data-doc-key', key);

            const titleText = link.textContent.trim();
            const rawFile = docsMap[key];
            const resolvedFile = rawFile
                ? (rawFile.includes('/') ? rawFile : `${folderHint}/${rawFile}`)
                : null;

            renderDocumentViewer(
                block,
                { title: titleText, file: resolvedFile },
                index > 0 ? keys[index - 1] : null,
                index < totalDocs - 1 ? keys[index + 1] : null,
                index,
                totalDocs,
                folderHint
            );
            container.appendChild(block);
        });
    }

    initAuxiliaryViewers();
    initControlViewers();
    initSubtopicViewers('theory-menu', 'theory-content', THEORY_SUBTOPIC_DOCS, 'док_умк/лекции');
    initSubtopicViewers('practice-menu', 'practice-content', PRACTICE_SUBTOPIC_DOCS, 'док_умк/практика');

    function showTargetBlock(menu, targetId) {
        const menuLinks = menu.querySelectorAll('.menu-link');
        const subtopicLinks = menu.querySelectorAll('.subtopic-link');
        const taskBlocks = document.querySelectorAll('.task-block');
        const targetBlock = document.getElementById(targetId);

        if (!targetBlock) return false;

        const targetMenuLink = menu.querySelector(`.menu-link[data-target="${targetId}"]`);
        const targetSubLink = menu.querySelector(`.subtopic-link[data-target="${targetId}"]`);

        if (!targetMenuLink && !targetSubLink) return false;

        menuLinks.forEach(l => l.classList.remove('active'));
        subtopicLinks.forEach(s => s.classList.remove('active'));
        taskBlocks.forEach(b => b.classList.remove('active'));

        targetBlock.classList.add('active');
        if (emptyState) emptyState.style.display = 'none';

        const docxStage = targetBlock.querySelector('.doc-viewer-stage[data-docx-src]');
        if (docxStage) {
            loadDocxIntoStage(docxStage, docxStage.dataset.docxSrc, docxStage.dataset.docxName);
        }

        if (targetMenuLink) {
            targetMenuLink.classList.add('active');
        }
        if (targetSubLink) {
            targetSubLink.classList.add('active');
            const parentLi = targetSubLink.closest('.has-subtopics');
            if (parentLi) {
                menu.querySelectorAll('.has-subtopics.open').forEach(function (openLi) {
                    if (openLi !== parentLi) openLi.classList.remove('open');
                });
                parentLi.classList.add('open');
                const parentMainLink = parentLi.querySelector(':scope > .menu-link');
                if (parentMainLink) parentMainLink.classList.add('active');
            }
        }
        return true;
    }

    function openParentGroupById(menu, groupId) {
        if (!groupId) return null;
        const sectionLink = menu.querySelector(`.menu-link[data-target="${groupId}"]`);
        if (!sectionLink) return null;
        const parentLi = sectionLink.closest('.has-subtopics');
        if (!parentLi) return null;

        menu.querySelectorAll('.has-subtopics.open').forEach(function (openLi) {
            if (openLi !== parentLi) openLi.classList.remove('open');
        });
        menu.querySelectorAll('.menu-link').forEach(l => l.classList.remove('active'));

        parentLi.classList.add('open');
        sectionLink.classList.add('active');
        return parentLi;
    }

    function initSidebarSection(menuId, searchInputId) {
        const menu = document.getElementById(menuId);
        if (!menu) return;

        const menuLinks = menu.querySelectorAll('.menu-link');
        const subtopicLinks = menu.querySelectorAll('.subtopic-link');
        const hasContentBlocks = document.querySelectorAll('.task-block').length > 0;

        function setParentOpenState(link, isOpen) {
            const parentLi = link ? link.closest('.has-subtopics') : null;
            if (!parentLi) return;
            parentLi.classList.toggle('open', isOpen);
        }

        menuLinks.forEach(function (link) {
            link.addEventListener('click', function (event) {
                event.preventDefault();
                const targetId = this.getAttribute('data-target');
                const parentLi = this.closest('.has-subtopics');

                if (parentLi) {
                    const willOpen = !parentLi.classList.contains('open');
                    menu.querySelectorAll('.has-subtopics.open').forEach(function (openLi) {
                        if (openLi !== parentLi) openLi.classList.remove('open');
                    });
                    parentLi.classList.toggle('open', willOpen);

                    menuLinks.forEach(l => l.classList.remove('active'));
                    if (willOpen) {
                        this.classList.add('active');
                        requestAnimationFrame(function () {
                            scrollMenuItemIntoView(parentLi, 'smooth');
                        });
                    }

                    if (hasContentBlocks && willOpen && targetId && showTargetBlock(menu, targetId)) {
                        history.replaceState(null, '', `#${targetId}`);
                    } else if (!hasContentBlocks && targetId) {
                        history.replaceState(null, '', willOpen ? `#${targetId}` : window.location.pathname);
                    }
                } else if (targetId && showTargetBlock(menu, targetId)) {
                    history.replaceState(null, '', `#${targetId}`);
                    scrollMenuItemIntoView(this, 'smooth');
                    closeMobileSidebar();
                }
            });
        });

        menu.closest('.layout-with-sidebar')?.querySelectorAll('.doc-viewer-block .doc-page-btn[data-nav-target]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                const nextTargetId = this.getAttribute('data-nav-target');
                if (!nextTargetId || !showTargetBlock(menu, nextTargetId)) return;
                history.replaceState(null, '', `#${nextTargetId}`);

                const nextLink = menu.querySelector(`.subtopic-link[data-target="${nextTargetId}"], .menu-link[data-target="${nextTargetId}"]`);
                if (nextLink) {
                    const focusTarget = nextLink.closest('.has-subtopics') || nextLink;
                    requestAnimationFrame(function () {
                        scrollMenuItemIntoView(focusTarget, 'smooth');
                    });
                }
            });
        });

        subtopicLinks.forEach(function (subLink) {
            subLink.addEventListener('click', function (event) {
                event.preventDefault();
                const targetId = this.getAttribute('data-target');
                const href = this.getAttribute('href');
                const resolvedId = targetId || (href && href.startsWith('#') ? href.slice(1) : '');

                if (hasContentBlocks && resolvedId && showTargetBlock(menu, resolvedId)) {
                    history.replaceState(null, '', `#${resolvedId}`);
                    scrollMenuItemIntoView(this, 'smooth');
                    closeMobileSidebar();
                    return;
                }

                menu.querySelectorAll('.subtopic-link').forEach(s => s.classList.remove('active'));
                this.classList.add('active');
                setParentOpenState(this, true);
                if (href && href.startsWith('#') && href.length > 1) {
                    history.replaceState(null, '', href);
                }
            });
        });

        const hash = window.location.hash ? window.location.hash.substring(1) : '';
        if (hash) {
            if (hasContentBlocks && showTargetBlock(menu, hash)) {
                const activeLink = menu.querySelector(`.subtopic-link[data-target="${hash}"], .menu-link[data-target="${hash}"]`);
                const focusTarget = activeLink ? (activeLink.closest('.has-subtopics') || activeLink) : null;
                if (focusTarget) {
                    requestAnimationFrame(function () {
                        scrollMenuItemIntoView(focusTarget, 'auto');
                    });
                }
            } else {
                const openedGroup = openParentGroupById(menu, hash);
                const subLink = menu.querySelector(`.subtopic-link[href="#${hash}"], .subtopic-link[data-target="${hash}"]`);
                if (subLink) {
                    subLink.classList.add('active');
                    setParentOpenState(subLink, true);
                }
                const focusTarget = (subLink && subLink.closest('li')) || openedGroup;
                if (focusTarget) {
                    requestAnimationFrame(function () {
                        scrollMenuItemIntoView(focusTarget, 'auto');
                    });
                }
            }
        }

        const searchInput = document.getElementById(searchInputId);
        if (searchInput) {
            searchInput.addEventListener('input', function () {
                const query = this.value.trim().toLowerCase();
                let firstMatchedLi = null;

                menu.querySelectorAll(':scope > li').forEach(function (li) {
                    const mainLink = li.querySelector('.menu-link');
                    const mainText = mainLink ? mainLink.textContent.toLowerCase() : '';
                    const subItems = li.querySelectorAll('.subtopic-list > li');

                    if (!query) {
                        li.style.display = '';
                        subItems.forEach(s => {
                            s.style.display = '';
                        });
                        return;
                    }

                    const mainMatches = mainText.includes(query);
                    let anySubMatches = false;

                    subItems.forEach(function (subLi) {
                        const subText = subLi.textContent.toLowerCase();
                        const matched = mainMatches || subText.includes(query);
                        subLi.style.display = matched ? '' : 'none';
                        if (subText.includes(query)) anySubMatches = true;
                    });

                    const isVisible = mainMatches || anySubMatches;
                    li.style.display = isVisible ? '' : 'none';
                    if (anySubMatches && li.classList.contains('has-subtopics')) {
                        li.classList.add('open');
                    }
                    if (isVisible && !firstMatchedLi) {
                        firstMatchedLi = li;
                    }
                });

                if (query && firstMatchedLi) {
                    requestAnimationFrame(function () {
                        scrollMenuItemIntoView(firstMatchedLi, 'smooth');
                    });
                }
            });
        }
    }

    initSidebarSection('practice-menu', 'practice-search');
    initSidebarSection('theory-menu', 'theory-search');
    initSidebarSection('control-menu', 'control-search');
    initSidebarSection('auxiliary-menu', 'auxiliary-search');

    // ==========================================
    // 3. СВОРАЧИВАНИЕ / РАЗВОРАЧИВАНИЕ МЕНЮ (ДЕСКТОП И МОБИЛЬНЫЙ)
    // ==========================================
    const sidebar = document.querySelector('.sidebar');
    const closeSidebarBtn = document.getElementById('close-sidebar-btn');
    const openSidebarBtn = document.getElementById('toggle-sidebar-btn');
    const mobileListFab = document.getElementById('mobile-list-fab');
    const sidebarBackdrop = document.getElementById('sidebar-backdrop');

    function closeMobileSidebar() {
        if (sidebar) sidebar.classList.remove('mobile-open');
        if (sidebarBackdrop) sidebarBackdrop.classList.remove('visible');
    }

    function openMobileSidebar() {
        if (sidebar) {
            sidebar.classList.remove('hidden');
            sidebar.classList.add('mobile-open');
        }
        if (sidebarBackdrop) sidebarBackdrop.classList.add('visible');
    }

    if (sidebar && closeSidebarBtn && openSidebarBtn) {
        if (window.innerWidth > 900 && localStorage.getItem('sidebarState') === 'hidden') {
            sidebar.classList.add('hidden');
            openSidebarBtn.classList.add('visible');
        }

        closeSidebarBtn.addEventListener('click', function () {
            if (window.innerWidth <= 900) {
                closeMobileSidebar();
            } else {
                sidebar.classList.add('hidden');
                openSidebarBtn.classList.add('visible');
                localStorage.setItem('sidebarState', 'hidden');
            }
        });

        openSidebarBtn.addEventListener('click', function () {
            sidebar.classList.remove('hidden');
            openSidebarBtn.classList.remove('visible');
            localStorage.setItem('sidebarState', 'visible');
        });

        window.addEventListener('resize', function () {
            if (window.innerWidth > 900) {
                closeMobileSidebar();
                if (localStorage.getItem('sidebarState') === 'hidden') {
                    sidebar.classList.add('hidden');
                    openSidebarBtn.classList.add('visible');
                } else {
                    sidebar.classList.remove('hidden');
                    openSidebarBtn.classList.remove('visible');
                }
            } else {
                sidebar.classList.remove('hidden');
                openSidebarBtn.classList.remove('visible');
            }
        });
    }

    if (mobileListFab) {
        mobileListFab.addEventListener('click', openMobileSidebar);
    }

    if (sidebarBackdrop) {
        sidebarBackdrop.addEventListener('click', closeMobileSidebar);
    }
});