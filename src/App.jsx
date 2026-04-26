import { useState, useEffect } from 'react';
import './App.css';

// 侧边栏菜单
const menuItems = [
    { key: 'home', label: '首页', icon: '🏠' },
    { key: 'my-gear', label: '我的装备', icon: '🎒' },
    { key: 'price-records', label: '装备价格记录', icon: '📊' },
    { key: 'orders', label: '订单管理', icon: '📦' },
    { key: 'settings', label: '设置', icon: '⚙️' },
];

// 区服选项
const serverOptions = [
    { value: '非赛 - 资料片', label: '非赛 - 资料片' },
    { value: '非赛 - 术士君临', label: '非赛 - 术士君临' },
    { value: '天梯 - 资料片', label: '天梯 - 资料片' },
    { value: '天梯 - 术士君临', label: '天梯 - 术士君临' },
];

// 装备类型选项
const gearTypes = [
    { value: '', label: '全部' },
    { value: 'helmet', label: '头盔' },
    { value: 'armor', label: '盔甲' },
    { value: 'weapon', label: '武器' },
    { value: 'shield', label: '盾牌' },
    { value: 'gloves', label: '手套' },
    { value: 'boots', label: '鞋子' },
    { value: 'belt', label: '腰带' },
    { value: 'amulet', label: '项链' },
    { value: 'ring', label: '戒指' },
    { value: 'jewel', label: '珠宝' },
    { value: 'charm', label: '护身符' },
];

function App() {
    const [activeMenu, setActiveMenu] = useState('my-gear');
    const [items, setItems] = useState([]);
    const [priceRecords, setPriceRecords] = useState([]);
    const [searchKeyword, setSearchKeyword] = useState('');
    const [selectedServer, setSelectedServer] = useState('all');
    const [selectedGearType, setSelectedGearType] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [editingType, setEditingType] = useState('item');
    const [accounts, setAccounts] = useState({ dd: '', tr: '' });
    const [showAccountsModal, setShowAccountsModal] = useState(false);

    // 分页状态 - 我的装备
    const [currentPage, setCurrentPage] = useState(1);
    const ITEMS_PER_PAGE = 8;

    // 分页状态 - 价格记录
    const [currentRecordPage, setCurrentRecordPage] = useState(1);

    // 加载装备数据
    useEffect(() => {
        loadItems();
        loadPriceRecords();
        loadAccounts();
    }, []);

    const loadItems = async () => {
        try {
            const data = await window.electronAPI.getItems();
            setItems(data);
        } catch (error) {
            console.error('加载装备失败:', error);
        }
    };

    const loadPriceRecords = async () => {
        try {
            const data = await window.electronAPI.getPriceRecords();
            setPriceRecords(data);
        } catch (error) {
            console.error('加载价格记录失败:', error);
        }
    };

    const loadAccounts = async () => {
        try {
            const data = await window.electronAPI.getAccounts();
            setAccounts(data);
        } catch (error) {
            console.error('加载账号失败:', error);
        }
    };

    // 解析属性值（从 code 或 attributes 字段）
    const parseAttributeValue = (item, attrName) => {
        const code = item.code || item.attributes || '';
        // 属性名映射
        const attrMap = {
            '力量': 'str', 'str': 'str',
            '敏捷': 'dex', 'dex': 'dex',
            '生命': 'life', 'life': 'life',
            '防御': 'def', 'def': 'def',
            '抗火': 'fr', 'fr': 'fr', 'fire': 'fr',
            '抗冰': 'cr', 'cr': 'cr', 'cold': 'cr',
            '抗电': 'lr', 'lr': 'lr', 'light': 'lr',
            '抗毒': 'pr', 'pr': 'pr', 'poison': 'pr',
            'max': 'max', 'ar': 'ar', 'ds': 'ds', 'os': 'os'
        };
        const normalizedAttr = attrMap[attrName.toLowerCase()] || attrName.toLowerCase();

        // 从 code 字段解析，支持两种格式：
        // 1. "313def 30max 30ar" (空格分隔)
        // 2. "313def/30max/30ar" (斜杠分隔)
        const patterns = [
            new RegExp(`(\\d+)\\s*${normalizedAttr}`, 'i'),
            new RegExp(`(?:^|[/\\s])(\\d+)${normalizedAttr}(?:[/\\s]|$)`, 'i')
        ];

        for (const pattern of patterns) {
            const match = code.match(pattern);
            if (match) {
                return parseInt(match[1], 10);
            }
        }
        return null;
    };

    // 检查关键词是否匹配（支持大于等于匹配）
    const matchKeyword = (item) => {
        if (!searchKeyword) return true;

        // 普通文本匹配
        const textMatch =
            item.name?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
            item.attributes?.toLowerCase().includes(searchKeyword.toLowerCase()) ||
            item.code?.toLowerCase().includes(searchKeyword.toLowerCase());
        if (textMatch) return true;

        // 数值属性匹配（支持"8 力量"、"300def"格式）
        const keywords = searchKeyword.split(/[\s,]+/).filter(k => k.trim());
        for (const kw of keywords) {
            // 匹配"数字 + 属性名"格式，如"8 力量"、"300def"
            const numAttrMatch = kw.match(/^(\d+)\s*(.+)$/);
            if (numAttrMatch) {
                const value = parseInt(numAttrMatch[1], 10);
                const attrName = numAttrMatch[2].trim();
                const itemValue = parseAttributeValue(item, attrName);
                if (itemValue !== null && itemValue >= value) {
                    return true;
                }
            }
        }
        return false;
    };

    // 筛选装备
    const filteredItems = items.filter(item => {
        const matchKeywordResult = matchKeyword(item);
        const matchServer = selectedServer === 'all' || item.server === selectedServer;
        const matchGearType = !selectedGearType || item.gearType === selectedGearType;
        return matchKeywordResult && matchServer && matchGearType;
    });

    // 筛选价格记录
    const filteredRecords = priceRecords.filter(item => {
        const matchKeywordResult = matchKeyword(item);
        const matchServer = selectedServer === 'all' || item.server === selectedServer;
        const matchGearType = !selectedGearType || item.gearType === selectedGearType;
        return matchKeywordResult && matchServer && matchGearType;
    });

    // 我的装备分页计算
    const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const endIndex = startIndex + ITEMS_PER_PAGE;
    const paginatedItems = filteredItems.slice(startIndex, endIndex);

    // 价格记录分页计算
    const totalRecordPages = Math.ceil(filteredRecords.length / ITEMS_PER_PAGE);
    const recordStartIndex = (currentRecordPage - 1) * ITEMS_PER_PAGE;
    const recordEndIndex = recordStartIndex + ITEMS_PER_PAGE;
    const paginatedRecords = filteredRecords.slice(recordStartIndex, recordEndIndex);

    // 重置页码当筛选条件改变时
    useEffect(() => {
        setCurrentPage(1);
        setCurrentRecordPage(1);
    }, [searchKeyword, selectedServer, selectedGearType]);

    // 删除装备
    const handleDelete = async (id) => {
        if (confirm('确定要删除这件装备吗？')) {
            try {
                await window.electronAPI.deleteItem(id);
                loadItems();
            } catch (error) {
                console.error('删除失败:', error);
                alert('删除失败');
            }
        }
    };

    // 删除价格记录
    const handleDeletePriceRecord = async (id) => {
        if (confirm('确定要删除这条价格记录吗？')) {
            try {
                await window.electronAPI.deletePriceRecord(id);
                loadPriceRecords();
            } catch (error) {
                console.error('删除失败:', error);
                alert('删除失败');
            }
        }
    };

    // 打开编辑窗口
    const handleEdit = (item) => {
        setEditingItem(item);
        setEditingType('item');
        setShowEditModal(true);
    };

    // 打开编辑窗口（价格记录）
    const handleEditPriceRecord = (item) => {
        setEditingItem(item);
        setEditingType('price-record');
        setShowEditModal(true);
    };

    // 新增装备
    const handleAdd = () => {
        setEditingItem(null);
        setEditingType('item');
        setShowEditModal(true);
    };

    // 新增价格记录
    const handleAddPriceRecord = () => {
        setEditingItem(null);
        setEditingType('price-record');
        setShowEditModal(true);
    };

    // 保存装备
    const handleSave = async (itemData) => {
        try {
            await window.electronAPI.saveItem(itemData);
            loadItems();
            setShowEditModal(false);
        } catch (error) {
            console.error('保存失败:', error);
            alert('保存失败');
        }
    };

    // 保存价格记录
    const handleSavePriceRecord = async (recordData) => {
        try {
            await window.electronAPI.savePriceRecord(recordData);
            loadPriceRecords();
            setShowEditModal(false);
        } catch (error) {
            console.error('保存失败:', error);
            alert('保存失败');
        }
    };

    // 保存账号
    const handleSaveAccounts = async () => {
        try {
            await window.electronAPI.saveAccounts(accounts);
            alert('账号已保存');
            setShowAccountsModal(false);
        } catch (error) {
            console.error('保存账号失败:', error);
            alert('保存失败');
        }
    };

    // 同步到 DD/TR（预留功能）
    const handleSync = (item) => {
        alert('同步功能开发中...\n\n未来将支持：\n- 自动同步装备到 DD 平台\n- 自动同步装备到 TR 平台');
    };

    // 渲染不同页面的内容
    const renderPageContent = () => {
        if (activeMenu === 'settings') {
            return (
                <div className="settings-page">
                    <div className="settings-section">
                        <h3>📱 账号管理</h3>
                        <div className="setting-item">
                            <label>DD 账号</label>
                            <input
                                type="text"
                                value={accounts.dd}
                                onChange={(e) => setAccounts({ ...accounts, dd: e.target.value })}
                                placeholder="输入 DD 账号"
                            />
                        </div>
                        <div className="setting-item">
                            <label>TR 账号</label>
                            <input
                                type="text"
                                value={accounts.tr}
                                onChange={(e) => setAccounts({ ...accounts, tr: e.target.value })}
                                placeholder="输入 TR 账号"
                            />
                        </div>
                        <div className="setting-actions">
                            <button className="btn btn-primary" onClick={handleSaveAccounts}>
                                💾 保存账号
                            </button>
                        </div>
                    </div>

                    <div className="settings-section">
                        <h3>📤 平台同步（开发中）</h3>
                        <p className="setting-desc">
                            未来将支持自动同步装备到 DD/TR 平台
                        </p>
                        <div className="coming-soon">
                            <span>🚧 功能开发中...</span>
                        </div>
                    </div>

                    <div className="settings-section">
                        <h3>ℹ️ 关于</h3>
                        <div className="about-info">
                            <p><strong>D2R 装备管理器</strong></p>
                            <p>版本：1.0.0</p>
                            <p>用于管理暗黑破坏神 2 装备的本地工具</p>
                        </div>
                    </div>
                </div>
            );
        }

        if (activeMenu === 'home') {
            const stats = {
                total: items.length,
                totalValue: items.reduce((sum, item) => sum + (parseFloat(item.price) || 0), 0),
                byServer: serverOptions.reduce((acc, server) => {
                    acc[server.value] = items.filter(i => i.server === server.value).length;
                    return acc;
                }, {})
            };

            return (
                <div className="home-page">
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-value">{stats.total}</div>
                            <div className="stat-label">装备总数</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-value">{stats.totalValue}</div>
                            <div className="stat-label">总价值 (FG)</div>
                        </div>
                        {serverOptions.map(server => (
                            <div key={server.value} className="stat-card">
                                <div className="stat-value">{stats.byServer[server.value] || 0}</div>
                                <div className="stat-label">{server.value}</div>
                            </div>
                        ))}
                    </div>

                    <div className="quick-actions">
                        <h3>快速操作</h3>
                        <div className="action-buttons">
                            <button className="btn btn-success" onClick={handleAdd}>
                                ➕ 添加装备
                            </button>
                            <button className="btn btn-primary" onClick={() => setActiveMenu('price-records')}>
                                📊 装备价格记录
                            </button>
                            <button className="btn btn-secondary" onClick={() => setActiveMenu('settings')}>
                                ⚙️ 账号设置
                            </button>
                        </div>
                    </div>
                </div>
            );
        }

        // 装备价格记录页面
        if (activeMenu === 'price-records') {
            return (
                <>
                    {/* 搜索和筛选 */}
                    <div className="filter-bar">
                        <div className="filter-group">
                            <select
                                className="filter-select"
                                value={selectedGearType}
                                onChange={(e) => setSelectedGearType(e.target.value)}
                            >
                                {gearTypes.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                            <select
                                className="filter-select"
                                value={selectedServer}
                                onChange={(e) => setSelectedServer(e.target.value)}
                            >
                                <option value="all">全部区服</option>
                                {serverOptions.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                            <input
                                type="text"
                                className="search-input"
                                placeholder="搜索关键字，空格分开多个关键字"
                                value={searchKeyword}
                                onChange={(e) => setSearchKeyword(e.target.value)}
                            />
                            <button className="btn btn-primary">🔍 搜索</button>
                            <button className="btn btn-success" onClick={handleAddPriceRecord}>+ 添加价格记录</button>
                        </div>
                        <button
                            className="btn btn-outline"
                            onClick={() => {
                                setSearchKeyword('');
                                setSelectedServer('all');
                                setSelectedGearType('');
                            }}
                        >
                            重置
                        </button>
                    </div>

                    {/* 价格记录列表 */}
                    <div className="gear-grid">
                        {paginatedRecords.length === 0 ? (
                            <div className="empty-state">
                                <p>暂无价格记录</p>
                                <button className="btn btn-primary" onClick={handleAddPriceRecord}>添加第一条记录</button>
                            </div>
                        ) : (
                            paginatedRecords.map(item => (
                                <GearCard
                                    key={item.id}
                                    item={item}
                                    onEdit={() => handleEditPriceRecord(item)}
                                    onDelete={() => handleDeletePriceRecord(item.id)}
                                    onSync={() => handleSync(item)}
                                />
                            ))
                        )}
                    </div>

                    {/* 分页控件 */}
                    {totalRecordPages > 1 && (
                        <div className="pagination">
                            <button
                                className="btn btn-outline"
                                onClick={() => setCurrentRecordPage(prev => Math.max(1, prev - 1))}
                                disabled={currentRecordPage === 1}
                            >
                                上一页
                            </button>
                            <span className="pagination-info">
                                第 {currentRecordPage} 页 / 共 {totalRecordPages} 页
                            </span>
                            <button
                                className="btn btn-outline"
                                onClick={() => setCurrentRecordPage(prev => Math.min(totalRecordPages, prev + 1))}
                                disabled={currentRecordPage === totalRecordPages}
                            >
                                下一页
                            </button>
                        </div>
                    )}
                </>
            );
        }

        // 订单管理页面（预留）
        if (activeMenu === 'orders') {
            return (
                <div className="empty-state" style={{ padding: '100px 20px' }}>
                    <h3>📦 订单管理</h3>
                    <p>功能开发中...</p>
                    <p style={{ color: '#718096', marginTop: '16px' }}>
                        未来将支持：<br />
                        - 交易订单记录<br />
                        - 订单状态跟踪<br />
                        - 发货管理
                    </p>
                </div>
            );
        }

        // 装备列表页面（我的装备）
        return (
            <>
                {/* 搜索和筛选 */}
                <div className="filter-bar">
                    <div className="filter-group">
                        <select
                            className="filter-select"
                            value={selectedGearType}
                            onChange={(e) => setSelectedGearType(e.target.value)}
                        >
                            {gearTypes.map(t => (
                                <option key={t.value} value={t.value}>{t.label}</option>
                            ))}
                        </select>
                        <select
                            className="filter-select"
                            value={selectedServer}
                            onChange={(e) => setSelectedServer(e.target.value)}
                        >
                            <option value="all">全部区服</option>
                            {serverOptions.map(opt => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <input
                            type="text"
                            className="search-input"
                            placeholder="搜索关键字，空格分开多个关键字"
                            value={searchKeyword}
                            onChange={(e) => setSearchKeyword(e.target.value)}
                        />
                        <button className="btn btn-primary">🔍 搜索</button>
                        <button className="btn btn-success" onClick={handleAdd}>+ 单个添加</button>
                    </div>
                    <button
                        className="btn btn-outline"
                        onClick={() => {
                            setSearchKeyword('');
                            setSelectedServer('all');
                            setSelectedGearType('');
                        }}
                    >
                        重置
                    </button>
                </div>

                {/* 装备列表 */}
                <div className="gear-grid">
                    {paginatedItems.length === 0 ? (
                        <div className="empty-state">
                            <p>暂无装备数据</p>
                            <button className="btn btn-primary" onClick={handleAdd}>添加第一件装备</button>
                        </div>
                    ) : (
                        paginatedItems.map(item => (
                            <GearCard
                                key={item.id}
                                item={item}
                                onEdit={() => handleEdit(item)}
                                onDelete={() => handleDelete(item.id)}
                                onSync={() => handleSync(item)}
                            />
                        ))
                    )}
                </div>

                {/* 分页控件 */}
                {totalPages > 1 && (
                    <div className="pagination">
                        <button
                            className="btn btn-outline"
                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                            disabled={currentPage === 1}
                        >
                            上一页
                        </button>
                        <span className="pagination-info">
                            第 {currentPage} 页 / 共 {totalPages} 页
                        </span>
                        <button
                            className="btn btn-outline"
                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={currentPage === totalPages}
                        >
                            下一页
                        </button>
                    </div>
                )}
            </>
        );
    };

    return (
        <div className="app">
            {/* 侧边栏 */}
            <aside className="sidebar">
                <div className="logo">
                    <h2>⚔️ D2R 装备管理器</h2>
                </div>
                <nav className="menu">
                    {menuItems.map(menu => (
                        <button
                            key={menu.key}
                            className={`menu-item ${activeMenu === menu.key ? 'active' : ''}`}
                            onClick={() => setActiveMenu(menu.key)}
                        >
                            <span className="menu-icon">{menu.icon}</span>
                            <span className="menu-label">{menu.label}</span>
                        </button>
                    ))}
                </nav>
            </aside>

            {/* 主内容区 */}
            <main className="main-content">
                {/* 顶部导航 */}
                <header className="top-bar">
                    <div className="breadcrumb">
                        <span>首页</span>
                        <span className="separator">/</span>
                        <span className="current">{menuItems.find(m => m.key === activeMenu)?.label}</span>
                    </div>
                </header>

                {renderPageContent()}
            </main>

            {/* 编辑模态框 */}
            {showEditModal && (
                <EditModal
                    item={editingItem}
                    type={editingType}
                    onSave={editingType === 'price-record' ? handleSavePriceRecord : handleSave}
                    onClose={() => setShowEditModal(false)}
                    defaultAccounts={accounts}
                />
            )}

            {/* 账号设置模态框（已移除，集成到设置页面） */}
        </div>
    );
}

// 装备卡片组件
function GearCard({ item, onEdit, onDelete, onSync }) {
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        if (item.image) {
            window.electronAPI.getImagePath(item.image).then(setImageUrl);
        }
    }, [item.image]);

    return (
        <div className="gear-card">
            <div className="gear-header">
                <span className="gear-name">{item.server || '装备'} - {item.gearType || '未分类'}</span>
            </div>

            <div className="gear-body">
                {imageUrl ? (
                    <img src={imageUrl} alt="装备" className="gear-image" />
                ) : (
                    <div className="gear-image-placeholder">无图片</div>
                )}
                <div className="gear-attributes">
                    <p className="attributes-cn">{item.attributes || '暂无属性'}</p>
                    <p className="attributes-code">{item.code || ''}</p>
                </div>
            </div>

            <div className="gear-info">
                <div className="info-row">
                    <span className="label">数量:</span>
                    <span className="value">{item.quantity || '1'}</span>
                </div>
                <div className="info-row">
                    <span className="label">单价 (CNY):</span>
                    <span className="price">{item.price || 0}</span>
                </div>
                {item.trPrice1Value && item.trPrice1Value !== '0' && (
                    <div className="info-row tr-price">
                        <span className="label">TR 价格:</span>
                        <span>
                            {item.trPrice1Unit} {item.trPrice1Value} / {item.trPrice1Base}
                            {item.trPrice2Value && item.trPrice2Value !== '0' && (
                                <> + {item.trPrice2Unit} {item.trPrice2Value} / {item.trPrice2Base}</>
                            )}
                            {item.trPrice3Value && item.trPrice3Value !== '0' && (
                                <> + {item.trPrice3Value} {item.trPrice3Base}</>
                            )}
                        </span>
                    </div>
                )}
                <div className="info-row">
                    <span className="label">角色:</span>
                    <span>{item.character || '-'}</span>
                </div>
                <div className="info-row">
                    <span className="label">更新:</span>
                    <span>{item.updatedAt ? formatTime(item.updatedAt) : '-'}</span>
                </div>
                <div className="info-row">
                    <span className="label">区服:</span>
                    <span className="server">{item.server || '-'}</span>
                </div>
            </div>

            <div className="gear-actions">
                <button className="action-btn refresh" title="刷新">🔄</button>
                <button className="action-btn edit" onClick={onEdit} title="改价/编辑">✏️</button>
                <button className="action-btn download" title="下载">⬇️</button>
                <button className="action-btn share" title="分享">🔗</button>
                <button className="action-btn sync" onClick={onSync} title="同步到 DD/TR">📤</button>
                <button className="action-btn delete" onClick={onDelete} title="删除">🗑️</button>
            </div>
        </div>
    );
}

// 编辑模态框组件
function EditModal({ item, type, onSave, onClose }) {
    const [formData, setFormData] = useState(item || {
        attributes: '',
        code: '',
        quantity: '1',
        price: '',
        trPrice1Unit: '爪',
        trPrice1Value: '0',
        trPrice1Base: '32020',
        trPrice2Unit: '爪',
        trPrice2Value: '0',
        trPrice2Base: '520',
        trPrice3Value: '0',
        trPrice3Base: 'Jah',
        character: '',
        server: '非赛 - 资料片',
        gearType: '',
        image: '',
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    const handleSelectImage = async () => {
        try {
            const result = await window.electronAPI.selectImage();
            if (result.success) {
                setFormData(prev => ({ ...prev, image: result.path }));
            }
        } catch (error) {
            console.error('选择图片失败:', error);
        }
    };

    // 符文选项
    const runeOptions = ['Jah', 'Ber', 'Sur', 'Lo', 'Ohm', 'Dol', 'Hel', 'Lem', 'Pul', 'Um', 'Mal', 'Ist', 'Gul', 'Vex', 'Ohm', 'Ber', 'Jah', 'Cham', 'Zod'];
    // 单位选项
    const unitOptions = ['爪', '足球', 'M'];

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content modal-wide" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>{item ? '编辑' + (type === 'price-record' ? '价格记录' : '装备') : '新增' + (type === 'price-record' ? '价格记录' : '装备')}</h3>
                    <button className="close-btn" onClick={onClose}>×</button>
                </div>

                <form onSubmit={handleSubmit} className="edit-form">
                    {/* 第一行：图片 + 属性 + 代码 */}
                    <div className="form-row-wide">
                        <div className="form-column">
                            <div className="form-group">
                                <label>装备图片</label>
                                <div className="image-select-box">
                                    <button type="button" className="btn btn-secondary" onClick={handleSelectImage}>
                                        📷 选择图片
                                    </button>
                                    {formData.image && (
                                        <>
                                            <ImagePreview filename={formData.image} large />
                                            <button
                                                type="button"
                                                className="btn btn-danger"
                                                onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                                            >
                                                移除图片
                                            </button>
                                        </>
                                    )}
                                </div>
                            </div>

                            <div className="form-group">
                                <label>装备属性（中文描述）</label>
                                <textarea
                                    name="attributes"
                                    value={formData.attributes}
                                    onChange={handleChange}
                                    rows="6"
                                    placeholder="例如：429 防御 55% 额外准确 1 幻影 1 吸血..."
                                />
                            </div>

                            <div className="form-group">
                                <label>装备代码（英文缩写）</label>
                                <input
                                    type="text"
                                    name="code"
                                    value={formData.code}
                                    onChange={handleChange}
                                    placeholder="例如：429def/55acc/1il/1dl/10ds..."
                                />
                            </div>
                        </div>

                        <div className="form-column">
                            {/* 价格信息 */}
                            <div className="form-row">
                                <div className="form-group">
                                    <label>数量</label>
                                    <input
                                        type="number"
                                        name="quantity"
                                        value={formData.quantity}
                                        onChange={handleChange}
                                        placeholder="1"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>单价 (CNY)</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={formData.price}
                                        onChange={handleChange}
                                        placeholder="0"
                                    />
                                </div>
                            </div>

                            {/* TR 价格设置 - 3 行显示 */}
                            <div className="form-group">
                                <label>TR 价格设置</label>
                                <div className="tr-price-rows">
                                    {/* 第一行 */}
                                    <div className="tr-price-row-item">
                                        <select name="trPrice1Unit" value={formData.trPrice1Unit} onChange={handleChange}>
                                            {unitOptions.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="number"
                                            name="trPrice1Value"
                                            value={formData.trPrice1Value}
                                            onChange={handleChange}
                                            placeholder="0"
                                        />
                                        <input
                                            type="text"
                                            name="trPrice1Base"
                                            value={formData.trPrice1Base}
                                            onChange={handleChange}
                                            placeholder="32020"
                                        />
                                    </div>
                                    {/* 第二行 */}
                                    <div className="tr-price-row-item">
                                        <select name="trPrice2Unit" value={formData.trPrice2Unit} onChange={handleChange}>
                                            {unitOptions.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                        <input
                                            type="number"
                                            name="trPrice2Value"
                                            value={formData.trPrice2Value}
                                            onChange={handleChange}
                                            placeholder="0"
                                        />
                                        <input
                                            type="text"
                                            name="trPrice2Base"
                                            value={formData.trPrice2Base}
                                            onChange={handleChange}
                                            placeholder="520"
                                        />
                                    </div>
                                    {/* 第三行 */}
                                    <div className="tr-price-row-item">
                                        <input
                                            type="number"
                                            name="trPrice3Value"
                                            value={formData.trPrice3Value}
                                            onChange={handleChange}
                                            placeholder="0"
                                        />
                                        <select name="trPrice3Base" value={formData.trPrice3Base} onChange={handleChange}>
                                            {runeOptions.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>装备类型</label>
                                    <select name="gearType" value={formData.gearType} onChange={handleChange}>
                                        <option value="">请选择</option>
                                        {gearTypes.filter(t => t.value).map(t => (
                                            <option key={t.value} value={t.value}>{t.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>区服</label>
                                    <select name="server" value={formData.server} onChange={handleChange}>
                                        {serverOptions.map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>存放角色</label>
                                <input
                                    type="text"
                                    name="character"
                                    value={formData.character}
                                    onChange={handleChange}
                                    placeholder="例如：德鲁伊小号"
                                />
                            </div>
                        </div>
                    </div>

                    <div className="modal-footer">
                        <button type="button" className="btn" onClick={onClose}>取消</button>
                        <button type="submit" className="btn btn-primary">保存</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// 图片预览组件
function ImagePreview({ filename, large = false }) {
    const [imageUrl, setImageUrl] = useState('');

    useEffect(() => {
        window.electronAPI.getImagePath(filename).then(setImageUrl);
    }, [filename]);

    if (!imageUrl) return null;

    return (
        <div className={`image-preview ${large ? 'large' : ''}`}>
            <img src={imageUrl} alt="预览" />
        </div>
    );
}

// 格式化时间
function formatTime(isoString) {
    if (!isoString) return '-';
    const date = new Date(isoString);
    const now = new Date();
    const diff = now - date;

    const hours = Math.floor(diff / (1000 * 60 * 60));
    if (hours < 24) {
        return `${hours}小时前`;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    if (days < 30) {
        return `${days}天前`;
    }

    return date.toLocaleDateString('zh-CN');
}

export default App;
