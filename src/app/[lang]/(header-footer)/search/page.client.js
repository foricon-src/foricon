'use client';

import { useEffect, useState, useMemo, useContext, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import FLink from 'Com/link';
import GetFamilyAndStyle from 'Com/get-family-n-style';
import { UserContext } from 'Com/user';
import { IconContext } from 'Com/icons';
import { Capital, Lower, Similarity } from 'Com/string-tools';
import Code from 'Com/code';
import Search from 'Com/search';
import Join from 'Com/join';
import useGo from 'Com/go';
import cssStyle from './page.module.css';
import Select from 'Com/f-select';
import useToggleSaveIcon from '../toggle-save-icon';

export default function PageClient() {
    let router = useRouter();
    let go = useGo();
    let searchParams = useSearchParams();

    let { user } = useContext(UserContext);
    let iconSet = useContext(IconContext);

    let [ type, setType ] = useState('');

    let toggleSaveIcon = useToggleSaveIcon();
    
    let topRef = useRef();
    let inputRef = useRef();
    let mainRef = useRef();

    let { lang } = document.documentElement;
    
    let initial = ((params) => {
        if (!params) return {
            search: '',
            family: 'all',
            style: 'all',
            version: 'b2',
            categories: [],
        }
        
        function verify(param) {
            if (param == 'k') return params.get('k') || '';
            if (param == 'f') return {
                regular: 'regular',
                duotone: 'duotone',
            }[params.get('f')] || 'all';
            if (param == 's') return {
                solid: 'solid',
                outline: 'outline'
            }[params.get('s')] || 'all';
            if (param == 'v') return {
                b1: 'b1',
            }[params.get('v')] || 'b2';
            if (param == 'c')
                return (params.get('c')?.split(';') || []).filter(category => webData.categories[category]);
        }
        
        return {
            search: verify('k'),
            family: verify('f'),
            style: verify('s'),
            version: verify('v'),
            categories: verify('c'),
        }
    })(searchParams)

    let [ inSaved, setInSaved ] = useState(false);
    let [ view, setView ] = useState(localStorage.getItem('view') || 'large');
    let [ sortOpt, setSortOpt ] = useState('ascending');
    let [ searchSortOpt, setSearchSortOpt ] = useState('bestMatch');

    let [ search, setSearch ] = useState(initial.search);
    let [ family, setFamily ] = useState(initial.family);
    let [ style, setStyle ] = useState(initial.style);
    let [ selectedCategories, selectCategories ] = useState(initial.categories);
    let [ version, setVersion ] = useState(initial.version);

    let [ page, setPage ] = useState(0);

    let [ selectedIcon, selectIcon ] = useState(null);
    let [ width, setWidth ] = useState(innerWidth);

    let [ priColor, setPriColor ] = useState('');
    let [ secColor, setSecColor ] = useState('');

    let filtered = useMemo(() => {
        if (!iconSet) return [];
        
        let icons = iconSet[version];
    
        return icons
            .sort(({ name: a }, { name: b }) => {
                let value = search ? searchSortOpt : sortOpt;
                let [ x, y ] = value == 'descending' ? [ b, a ] : [ a, b ];
                return value == 'bestMatch'
                    ? Similarity(b, search) - Similarity(a, search)
                    : x.localeCompare(y)
            })
            .filter(({ name, categories }) => {
                let normalized = Lower(name).replace(/[+-]/g, ' ');
                return (
                    (
                        normalized.includes(search) || Similarity(normalized, search) > 0.65
                    ) && (
                        !selectedCategories.length || selectedCategories.every(c => categories.includes(c))
                    )
                ) && (!inSaved || user.doc.savedIcons.some(i => i == name))
            })
            .flatMap(icon => {
                return (
                    family == 'all' && style == 'all' ? icon.styles :
                    family == 'all' ? [ '', 'duotone/', 'sharp/' ].map(i => `${i}${style}`) :
                    style == 'all' ? [ 'solid', 'outline' ].map(
                        i => `${family == 'regular' ? '' : `${family}/`}${i}`
                    ) :
                    [ `${family == 'regular' ? '' : `${family}/`}${style}` ]
                ).filter(i => icon.styles.includes(i)).map(style => ({ icon, style }))
            })
    }, [
        user,
        iconSet,
        search, family, style, selectedCategories, version,
        inSaved, sortOpt, searchSortOpt,
    ])
    let columns = useMemo(() => {
        let elem = qSelec(`.${cssStyle.results}`);
        return iconSet && elem ? getComputedStyle(elem).gridTemplateColumns.split(' ').length : 1;
    }, [ iconSet, width, view ])
    let perPage = useMemo(() => {
        let rows = Math.floor(
            (view == 'large' ? 150 : view == 'small' ? 300 : 160) / columns
        )
        return columns * rows;
    }, [ columns ])
    let currentPage = Math.min(Math.floor(filtered.length / perPage), page);
    let currentIcons = useMemo(() => {
        let start = perPage * currentPage;
        return filtered.slice(start, start + perPage);
    }, [ filtered, currentPage, perPage ])
    let categoryCounts = useMemo(() => {
        let cloned = structuredClone(webData.categories);
        filtered.forEach(({ icon: { categories } }) => 
            categories.forEach(c => cloned[c].count = (cloned[c].count || 0) + 1)
        )
        return cloned;
    }, [ filtered ])

    let sortOpts = {
        ascending: {
            icon: {
                name: 'arrow-down-a-z',
                isOutline: true,
            },
            en: 'Ascending',
            vi: 'Tăng dần',
            fr: 'Ascendant',
            it: 'Ascendente',
            ko: '상승',
            ja: '上昇',
            de: 'Aufsteigend',
            nl: 'Stijgend',
            da: 'Stigende',
            pt: 'Ascendente',
            es: 'Ascendente',
            ru: 'Восходящий',
        },
        descending: {
            icon: {
                name: 'arrow-down-z-a',
                isOutline: true,
            },
            en: 'Descending',
            vi: 'Giảm dần',
            fr: 'Descendant',
            it: 'Discendente',
            ko: '하강',
            ja: '下降',
            de: 'Absteigend',
            nl: 'Dalend',
            da: 'Faldende',
            pt: 'Descendente',
            es: 'Descendente',
            ru: 'нисходящий',
        },
        bestMatch: {
            icon: { name: 'sparkle' },
            en: 'Best match',
            vi: 'Phù hợp nhất',
            fr: 'Meilleure correspondance',
            it: 'Miglior abbinamento',
            ko: '최적의 매치',
            ja: 'ベストマッチ',
            de: 'Beste Übereinstimmung',
            nl: 'Beste match',
            da: 'Bedste match',
            pt: 'Melhor combinação',
            es: 'Mejor coincidencia',
            ru: 'Лучший матч',
        },
    }
    let viewOpts = [
        {
            icon: 'grid-4',
            value: 'large',

            en: 'Large icons',
            vi: 'Biểu tượng lớn',
            fr: 'Grandes icônes',
            it: 'Icone grandi',
            ko: '큰 아이콘',
            ja: '大きなアイコン',
            de: 'Große Symbole',
            nl: 'Grote iconen',
            da: 'Store ikoner',
            pt: 'Ícones grandes',
            es: 'Iconos grandes',
            ru: 'Большие значки',
        },
        {
            icon: 'grid-9',
            value: 'small',
            
            en: 'Small icons',
            vi: 'Biểu tượng nhỏ',
            fr: 'Petites icônes',
            it: 'Piccole icone',
            ko: '작은 아이콘',
            ja: '小さいアイコン',
            de: 'Kleine Symbole',
            nl: 'Kleine iconen',
            da: 'Små ikoner',
            pt: 'Ícones pequenos',
            es: 'Iconos pequeños',
            ru: 'Маленькие значки',
        },
        {
            icon: 'list',
            value: 'tiles',
            
            en: 'Tiles',
            vi: 'Ô gạch',
            fr: 'Carrelage',
            it: 'Piastrelle',
            ko: '타일',
            ja: 'タイル',
            de: 'Fliesen',
            nl: 'Tegels',
            da: 'Fliser',
            pt: 'Azulejos',
            es: 'Azulejos',
            ru: 'Плитка',
        }
    ].map(({ icon, value, ...texts }) =>
        <li
            key={value}
            className={Join(' ', width > 900 && 'tooltip top', view == value && 'active')}
            onClick={() => setView(value)}
        >
            <f-icon icon={icon} i-s={icon == 'list' && 'outline'}></f-icon>
            <span>{texts[lang]}</span>
        </li>
    )

    let copiedToClipboard = {
        en: 'Copied to clipboard',
        vi: 'Đã sao chép vào bộ nhớ tạm',
        fr: 'Copié dans le presse-papiers',
        it: 'Copiato negli appunti',
        ko: '클립보드에 복사됨',
        ja: 'クリップボードにコピーされました',
        de: 'In die Zwischenablage kopiert',
        nl: 'Gekopieerd naar het klembord',
        da: 'Kopieret til udklipsholderen',
        pt: 'Copiado para a área de transferência',
        es: 'Copiado al portapapeles',
        ru: 'Скопировано в буфер обмена',
    }[lang]
    
    function formatKeyword(value, reversed) {
        return value.replaceAll(...(reversed ? [ '+', ' ' ] : [ ' ', '+' ]));
    }
    function check() {
        setWidth(innerWidth);
    }
    function dynamic(dropdown, values, variable, func) {
        return width > 900
            ? <>
                <li className={Join(' ', variable == 'all' && 'active', width < 1100 && 'tooltip top')} onClick={() => func('all')}>
                    {width < 1100 && <f-icon icon='empty-set' i-s='outline'/>}
                    <span>{
                        {
                            en: 'All',
                            vi: 'Tất cả',
                            fr: 'Tout',
                            it: 'Tutto',
                            ko: '모두',
                            ja: '全て',
                            de: 'Alle',
                            nl: 'Alle',
                            da: 'Alle',
                            pt: 'Tudo',
                            es: 'Todo',
                            ru: 'Все',
                        }[lang]
                    }</span>
                </li>
                {
                    values.map(({ icon: { name, style }, value }) => {
                        return <li key={value} className={Join(' ', variable == value && 'active', width < 1100 && 'tooltip top')} onClick={() => func(value)}>
                            {width < 1100 && <f-icon icon={name} i-s={style}/>}
                            <span>{Capital(value)}</span>
                        </li>
                    })
                }
            </>
            : <li>
                <f-icon icon={dropdown.icon}/>
                <span>{dropdown.title}</span>
                <ul className='btn-list vertical'>
                    <li className={variable == 'all' && 'active'} onClick={() => func('all')}>
                        {width < 1100 && <f-icon icon='empty-set' i-s='outline'/>}
                        <span>{
                            {
                                en: 'All',
                                vi: 'Tất cả',
                                fr: 'Tout',
                                it: 'Tutto',
                                ko: '모두',
                                ja: '全て',
                                de: 'Alle',
                                nl: 'Alle',
                                da: 'Alle',
                                pt: 'Tudo',
                                es: 'Todo',
                                ru: 'Все',
                            }[lang]
                        }</span>
                    </li>
                    {
                        values.map(({ icon: { name, style }, value }) => {
                            return <li key={value} className={variable == value && 'active'} onClick={() => func(value)}>
                                <f-icon icon={name} i-s={style}/>
                                <span>{Capital(value)}</span>
                            </li>
                        })
                    }
                </ul>
            </li>
    }
    
    useEffect(() => {(async () => {
        let top = topRef.current;

        check();
        
        addEvLis(window, 'resize', check);
        addEvLis(document, 'click', async ({ target }) => {
            (
                ![
                    qSelec(`.${cssStyle.bar}`),
                    qSelec(`.${cssStyle.results} > .active`),
                    qSelec('.modal'),
                ].filter(Boolean).some(i => i.contains(target))
                ||
                qSelec(`.${cssStyle.bar} > .${cssStyle.categories} > .btn-list`).contains(target)
            ) && selectIcon(null);
        })
        addEvLis(document, 'scroll',
            () => window.scrollY >= (mainRef.current?.offsetTop || 88) - 88 ? activate(top) : deactivate(top)
        )
    })()}, [])
    useEffect(() => {
        let value = [
            `v=${version}`,
            search && `k=${formatKeyword(search)}`,
            selectedCategories.length && `c=${selectedCategories.join(';')}`,
            `f=${family}`,
            `s=${style}`
        ].filter(Boolean).join('&')
        location.search != value && history.replaceState(null, '', `?${value}`);
    }, [ search, family, style, version, selectedCategories ])
    useEffect(() => {
        let manager = evLisMan(
            document,
            'keyup',
            ({ key }) => key == '/' && inputRef.current.focus({ preventScroll: true }),
            true,
        )
        return () => manager.remv();
    }, [])
    useEffect(() => { localStorage.setItem('view', view) }, [ view ]);
    useEffect(() => {
        if (!selectedIcon) return;
        let { f, s } = GetFamilyAndStyle(selectedIcon.style);
        router.prefetch(`icon/${f}/${s}/${selectedIcon.name}`);
    }, [ selectedIcon ])

    return <>
        <div className='modal confirm' id='choose-layers'>
            <div>
                <h3>{
                    {
                        en: 'Select layer(s) to download',
                        vi: 'Chọn (các) lớp để tải xuống',
                        fr: 'Sélectionnez la/les couche(s) à télécharger',
                        it: 'Seleziona il/i layer da scaricare',
                        ko: '다운로드할 레이어 선택',
                        ja: 'ダウンロードするレイヤーを選択',
                        de: 'Wählen Sie die Ebene(n) zum Herunterladen aus',
                        nl: 'Selecteer laag/lagen om te downloaden',
                        da: 'Vælg lag til download',
                        pt: 'Selecione camada(s) para download',
                        es: 'Seleccione capa(s) para descargar',
                        ru: 'Выберите слой(и) для загрузки',
                    }[lang]
                }</h3>
                <p>{
                    {
                        en: `Download selected layer(s) as ${type}`,
                        vi: `Tải xuống lớp đã chọn dưới dạng ${type}`,
                        fr: `Télécharger la/les couche(s) sélectionnée(s) en tant que ${type}`,
                        it: `Scarica il/i layer selezionato/i come ${type}`,
                        ko: `선택한 레이어를 다음 형식으로 다운로드 ${type}`,
                        ja: `選択したレイヤーを次の形式でダウンロード ${type}`,
                        de: `Ausgewählte Ebene(n) herunterladen als ${type}`,
                        nl: `Download geselecteerde laag/lagen als ${type}`,
                        da: `Download valgte lag som ${type}`,
                        pt: `Baixar camada(s) selecionada(s) como ${type}`,
                        es: `Descargar capa(s) seleccionada(s) como ${type}`,
                        ru: `Скачать выбранный(е) слой(и) как ${type}`,
                    }[lang]
                }</p>
                <div className='checkboxes'>
                    <label>
                        <input type='checkbox' value='pri'/><div className='checkmark'></div>Primary
                    </label>
                    {selectedIcon?.style.startsWith('duotone-') && <label>
                        <input type='checkbox' value='sec'/><div className='checkmark'></div>Secondary
                    </label>}
                </div>
                <div>
                    <button className='secondary'>{
                        {
                            en: 'Cancel',
                            vi: 'Hủy',
                            fr: 'Annuler',
                            it: 'Cancellare',
                            ko: '취소',
                            ja: 'キャンセル',
                            de: 'Stornieren',
                            nl: 'Annuleren',
                            da: 'Ophæve',
                            pt: 'Cancelar',
                            es: 'Cancelar',
                            ru: 'Отмена',
                        }[lang]
                    }</button>
                    <button className='primary'>{
                        {
                            en: 'Download',
                            vi: 'Tải xuống',
                            fr: 'Télécharger',
                            it: 'Scaricamento',
                            ko: '다운로드',
                            ja: 'ダウンロード',
                            de: 'Herunterladen',
                            nl: 'Download',
                            da: 'Download',
                            pt: 'Transferir',
                            es: 'Descargar',
                            ru: 'Скачать',
                        }[lang]
                    }</button>
                </div>
            </div>
        </div>
        {!user && <div className='banner blue'>
            {
                {
                    en: 'Enjoy free icons - sign up to access the entire set!',
                    vi: 'Tận hưởng các biểu tượng miễn phí - đăng ký để truy cập toàn bộ bộ sưu tập',
                    fr: "Profitez d'icônes gratuites - inscrivez-vous pour accéder à l'ensemble complet !",
                    it: "Approfitta delle icone gratuite: registrati per accedere all'intero set!",
                    ko: '무료 아이콘을 즐겨보세요! 가입하시면 전체 아이콘을 이용하실 수 있습니다!',
                    ja: '無料アイコンをお楽しみください！登録すると全セットにアクセスできます！',
                    de: 'Sichern Sie sich kostenlose Icons - melden Sie sich an, um Zugriff auf das gesamte Set zu erhalten!',
                    nl: 'Geniet van gratis iconen - meld je aan om toegang te krijgen tot de volledige set!',
                    da: 'Nyd gratis ikoner - tilmeld dig for at få adgang til hele sættet!',
                    pt: '¡Disfruta de iconos gratuitos! Regístrate para acceder al conjunto completo.',
                    es: 'Desfrute de ícones gratuitos - registe-se para aceder ao conjunto completo!',
                    ru: 'Наслаждайтесь бесплатными иконками — зарегистрируйтесь, чтобы получить доступ ко всему набору!',
                }[lang]
            }
            <FLink href='/signup' className='btn'>{
                {
                    en: 'Sign up',
                    vi: 'Đăng ký',
                    fr: "S'inscrire",
                    it: 'Iscrizione',
                    ko: '가입하기',
                    ja: 'サインアップ',
                    de: 'Melden Sie sich an',
                    nl: 'Aanmelden',
                    da: 'Tilmelde',
                    pt: 'Inscrever-se',
                    es: 'Inscribirse',
                    ru: 'Зарегистрироваться',
                }[lang]
            }</FLink>
        </div>}
        <div ref={topRef} className={`outer-corner ${cssStyle.top}`}>
            <Search ref={inputRef} value={search} onInput={e => setSearch(e.currentTarget.value)} placeholder={
                {
                    en: 'Find the perfect icon for your next masterpiece…',
                    vi: 'Tìm biểu tượng hoàn hảo cho kiệt tác tiếp theo của bạn…',
                    fr: "Trouvez l'icône parfaite pour votre prochaine création…",
                    it: "Trova l'icona perfetta per il tuo prossimo capolavoro…",
                    ko: '다음 작품을 위한 완벽한 아이콘을 찾아보세요…',
                    ja: '次の傑作にぴったりのアイコンを見つけましょう…',
                    de: 'Finden Sie das perfekte Icon für Ihr nächstes Meisterwerk…',
                    nl: 'Vind het perfecte icoon voor je volgende meesterwerk…',
                    da: 'Find det perfekte ikon til dit næste mesterværk…',
                    pt: 'Encontre o ícone perfeito para sua próxima obra-prima…',
                    es: 'Encuentra el icono perfecto para tu próxima obra maestra…',
                    ru: 'Найдите идеальную иконку для вашего следующего шедевра…',
                }[lang]
            }/>
            <Select
                options={[
                    {
                        text: 'Beta 2+',
                        value: 'b2',
                    },
                    {
                        text: 'Beta 1.7.5',
                        value: 'b1',
                    },
                ]}
                value={version}
                onChange={setVersion}
            />
            <div className={cssStyle.options}>
                <ul className='btn-list line-active'>{
                    dynamic(
                        {
                            icon: 'folders',
                            title: {
                                en: 'Families',
                                vi: 'Bộ biểu tượng',
                                fr: 'Familles',
                                it: 'Famiglie',
                                ko: '아이콘 세트',
                                ja: 'アイコンセット',
                                de: 'Familien',
                                nl: 'Families',
                                da: 'Familier',
                                pt: 'Famílias',
                                es: 'Familias',
                                ru: 'Семейства',
                            }[lang],
                        },
                        [
                            {
                                icon: { name: 'square' },
                                value: 'regular',
                            },
                            {
                                icon: { name: 'clone', style: 'duotone/solid' },
                                value: 'duotone',
                            },
                        ],
                        family, setFamily
                    )
                }</ul>
                <ul className='btn-list line line-active'>{
                    dynamic(
                        {
                            icon: 'brush',
                            title: {
                                en: 'Styles',
                                vi: 'Kiểu',
                                fr: 'Styles',
                                it: 'Stili',
                                ko: '스타일',
                                ja: 'スタイル',
                                de: 'Stile',
                                nl: 'Stijlen',
                                da: 'Stilarter',
                                pt: 'Estilos',
                                es: 'Estilos',
                                ru: 'Стили',
                            }[lang],
                        },
                        [
                            {
                                icon: { name: 'circle' },
                                value: 'solid',
                            },
                            {
                                icon: { name: 'bars', style: 'outline' },
                                value: 'outline',
                            },
                        ],
                        style, setStyle
                    )
                }</ul>
                <ul className='btn-list'>
                    <li className={`tooltip top`}>
                        <f-icon icon='palette'/>
                        <span>{
                            {
                                en: 'Add colors',
                                vi: 'Thêm màu',
                                fr: 'Ajouter des couleurs',
                                it: 'Aggiungi i colori',
                                ko: '색상을 추가하세요',
                                ja: '色を加える',
                                de: 'Füge Farben hinzu',
                                nl: 'Voeg kleuren toe',
                                da: 'Tilføj farver',
                                pt: 'Adicionar cores',
                                es: 'Añade colores',
                                ru: 'Добавить цвета',
                            }[lang]
                        }</span>
                        <div>
                            <form>
                                <span>Primary color</span>
                                <input type='color' value={priColor} onInput={e => setPriColor(e.currentTarget.value)}/>
                                <span>Secondary color</span>
                                <input type='color' value={secColor} onInput={e => setSecColor(e.currentTarget.value)}/>
                            </form>
                            <ul className='btn-list darker'>
                                <li onClick={() => {
                                    setPriColor('');
                                    setSecColor('');
                                }}>
                                    <f-icon icon='rotate-right' i-s='outline'></f-icon>
                                    <span>{
                                        {
                                            en: 'Reset',
                                            vi: 'Đặt lại',
                                            fr: 'Réinitialiser',
                                            it: 'Reset',
                                            ko: '다시 놓기',
                                            ja: 'リセット',
                                            de: 'Zurücksetzen',
                                            nl: 'Reset',
                                            da: 'Nulstil',
                                            pt: 'Reiniciar',
                                            es: 'Reiniciar',
                                            ru: 'Перезагрузить',
                                        }[lang]
                                    }</span>
                                </li>
                            </ul>
                        </div>
                    </li>
                    <li className={`tooltip top`}>
                        <f-icon
                            icon={sortOpts[search ? searchSortOpt : sortOpt].icon.name}
                            i-s={sortOpts[search ? searchSortOpt : sortOpt].icon.isOutline && 'outline'}
                        />
                        <span>{
                            {
                                en: 'Sort',
                                vi: 'Sắp xếp',
                                fr: 'Trier',
                                it: 'Ordinare',
                                ko: '종류',
                                ja: '選別',
                                de: 'Sortieren',
                                nl: 'Soort',
                                da: 'Sortere',
                                pt: 'Ordenar',
                                es: 'Clasificar',
                                ru: 'Сортировка',
                            }[lang]
                        }</span>
                        <ul className='btn-list vertical'>{
                            Object.keys(sortOpts).slice(0, search ? 3 : 2).map(i => {
                                let { icon, ...texts } = sortOpts[i];
                                return <li
                                    key={i}
                                    className={(search ? searchSortOpt : sortOpt) == i && 'active'}
                                    onClick={() => search ? setSearchSortOpt(i) : setSortOpt(i)}
                                >
                                    <f-icon icon={icon.name} i-s={icon.isOutline && 'outline'}/>
                                    <span>{texts[lang]}</span>
                                </li>
                            })
                        }</ul>
                    </li>
                    <li
                        className={`tooltip top${inSaved ? ' active' : ''}`}
                        inert={!user}
                        onClick={() => setInSaved(!inSaved)}
                    >
                        <f-icon icon='bookmark'/>
                        <span>{
                            {
                                en: 'Saved',
                                vi: 'Đã lưu',
                                fr: 'Sauvé',
                                it: 'Salvato',
                                ko: '저장됨',
                                ja: '保存済み',
                                de: 'Gespeichert',
                                nl: 'Opgeslagen',
                                da: 'Gemt',
                                pt: 'Salvo',
                                es: 'Guardado',
                                ru: 'Сохранено',
                            }[lang]
                        }</span>
                    </li>
                </ul>
                <ul className='btn-list line line-active'>
                    {width <= 900 ? <li className='tooltip top'>
                        <f-icon icon='eye'/>
                        <span>{
                            {
                                en: 'Views',
                                vi: 'Chế độ xem',
                                fr: 'Vues',
                                it: 'Visualizzazioni',
                                ko: '보기',
                                ja: '表示',
                                de: 'Ansichten',
                                nl: 'Weergaven',
                                da: 'Visninger',
                                pt: 'Visualizações',
                                es: 'Vistas',
                                ru: 'Виды',
                            }[lang]
                        }</span>
                        <ul className='btn-list vertical'>{viewOpts}</ul>
                    </li> : viewOpts}
                    <li className='tooltip top line'>
                        <f-icon icon='gear'></f-icon>
                        <span>{
                            {
                                en: 'Settings',
                                vi: 'Cài đặt',
                                fr: 'Paramètres',
                                it: 'Impostazioni',
                                ko: '설정',
                                ja: '設定',
                                de: 'Einstellungen',
                                nl: 'Instellingen',
                                da: 'Indstillinger',
                                pt: 'Configurações',
                                es: 'Ajustes',
                                ru: 'Настройки',
                            }[lang]
                        }</span>
                    </li>
                </ul>
            </div>
        </div>
        <div ref={mainRef} className={`${cssStyle.main} dk-bg`}>
            <h5 onClick={({ currentTarget }) => isActive(currentTarget) ? deactivate(currentTarget) : activate(currentTarget)}>{
                {
                    en: 'Categories',
                    vi: 'Thể loại',
                    fr: 'Catégories',
                    it: 'Categorie',
                    ko: '카테고리',
                    ja: 'カテゴリー',
                    de: 'Kategorien',
                    nl: 'Categorieën',
                    da: 'Kategorier',
                    pt: 'Categorias',
                    es: 'Categorías',
                    ru: 'Категории',
                }[lang]
            }</h5>
            <h5>{
                {
                    en: `Showing ${filtered.length} results`,
                    vi: `Đang hiển thị ${filtered.length} kết quả`,
                    fr: `Affichage de ${filtered.length} résultats`,
                    it: `Visualizzazione di ${filtered.length} risultati`,
                    ko: `${filtered.length} 개의 결과 표시 중`,
                    ja: `${filtered.length} 件の結果を表示`,
                    de: `Zeigt ${filtered.length} ergebnisse`,
                    nl: `Er worden ${filtered.length} resultaten weergegeven`,
                    da: `Viser ${filtered.length} resultater`,
                    pt: `Mostrando ${filtered.length} resultados`,
                    es: `Mostrando ${filtered.length} resultados`,
                    ru: `Показано ${filtered.length} результата`,
                }[lang]
            }
            </h5>
            <div className={`${cssStyle.categories} ${cssStyle.scrollBottom}`}>
                <ul className='btn-list vertical' onScroll={({ currentTarget }) => {
                    let { scrollTop, scrollHeight, clientHeight, parentNode } = currentTarget;
                    parentNode.classList[scrollTop == 0 ? 'remove' : 'add'](cssStyle.scrollTop);
                    parentNode.classList[scrollTop + clientHeight == scrollHeight ? 'remove' : 'add'](cssStyle.scrollBottom);
                }}>{
                    Object.entries(categoryCounts)
                        .filter(([ key, { count } ]) => selectedCategories.includes(key) || count > 0)
                        .sort(([ , a ], [ , b ]) => a[lang].localeCompare(b[lang]))
                        .map(([ key, { icon, count, ...texts } ]) => (
                            <li key={key} className={selectedCategories.includes(key) && 'active'} onClick={() => {
                                let arr = [ ...selectedCategories ];
                                let i = arr.indexOf(key);
                                i < 0 ? arr.push(key) : arr.splice(i, 1);
                                selectCategories(arr);
                            }}>
                                <span key={key} dangerouslySetInnerHTML={{
                                    __html: icon + texts[lang]
                                }}/>
                                <span>{count || 0}</span>
                            </li>
                        ))
                }</ul>
            </div>
            <div className={cssStyle.results} style={{ '--primary-color': priColor, '--secondary-color': secColor }}>
                <ul className={`${cssStyle.grid} ${cssStyle[view]}`}>{
                    currentIcons.map(({ icon, style }) => (
                        <li
                            key={`${icon.name} | ${style}`}
                            className={icon.name == selectedIcon?.name && style == selectedIcon?.style && 'active'}
                            onClick={async () => {
                                let replaced = style.replace('/', '-');
                                await wait(.2);
                                selectIcon({
                                    name: icon.name,
                                    style,
                                    glyphs: icon.glyphs[replaced],
                                    unicodes: icon.unicodes[replaced].split('|'),
                                    categories: icon.categories,
                                })
                            }
                        }>
                            <f-icon
                                icon={icon.name}
                                i-s={style}
                                style={{ '--primary-color': 'inherit', '--secondary-color': 'inherit' }}
                                {...(() => {
                                    let obj = {};
                                    version == 'b1' && (obj.b1 = '');
                                    return obj;
                                })()}
                            />
                            <span>{icon.name}</span>
                        </li>
                    ))
                }</ul>
                <ul className={`btn-list line-active top ${cssStyle.pages}`}>{
                    (() => {
                        let length = Math.ceil(filtered.length / perPage);
                        let arr = Array.from({ length }).map((_, i) => (
                            <li key={i} onClick={() => setPage(i)} className={currentPage == i && 'active'}>{i + 1}</li>
                        ))
                        let limited = Math.min(Math.max(2, page), length - 3);

                        return [
                            page > 0 && <li key='prev' onClick={() => setPage(page - 1)}>
                                <f-icon icon='chevron-left-small' i-s='outline'/>
                                <span>{
                                    {
                                        en: 'Prev',
                                        vi: 'Trước',
                                        fr: 'Précédent',
                                        it: 'Precedente',
                                        ko: '이전의',
                                        ja: '前の',
                                        de: 'Vorherige',
                                        nl: 'Vorig',
                                        da: 'Tidligere',
                                        pt: 'Anterior',
                                        es: 'Previo',
                                        ru: 'Предыдущий',
                                    }[lang]
                                }</span>
                            </li>,
                            ...(arr.length > 5 ? [
                                arr[0],
                                limited > 2 && <li key='dots1' style={{ pointerEvents: 'none' }}>...</li>,
                                ...arr.slice(limited - 1, limited + 2),
                                limited < length - 3 && <li key='dots2' style={{ pointerEvents: 'none' }}>...</li>,
                                arr[length - 1],
                            ] : arr),
                            page < length - 1 && <li key='next' onClick={() => setPage(page + 1)}>
                                <span>{
                                    {
                                        en: 'Next',
                                        vi: 'Sau',
                                        fr: 'Suivant',
                                        it: 'Prossimo',
                                        ko: '다음',
                                        ja: '次',
                                        de: 'Nächste',
                                        nl: 'Volgende',
                                        da: 'Næste',
                                        pt: 'Seguinte',
                                        es: 'Próximo',
                                        ru: 'Следующий',
                                    }[lang]
                                }</span>
                                <f-icon icon='chevron-right-small' i-s='outline'/>
                            </li>
                        ]
                    })()
                }</ul>
            </div>
        </div>
        <div className={cssStyle.bar + (selectedIcon ? ' active' : '')}>
            <div>
                <h6>{selectedIcon?.name}</h6>
                {user && <span onClick={() => selectedIcon && toggleSaveIcon(selectedIcon.name)}>
                    <f-icon
                        icon='bookmark'
                        i-s={user.doc.savedIcons.some(i => i == selectedIcon?.name) ? 'solid' : 'outline'}
                    />
                    {
                        (
                            user.doc.savedIcons.some(i => i == selectedIcon?.name) ? {
                                en: 'Saved',
                                vi: 'Đã lưu',
                                fr: 'Sauvé',
                                it: 'Salvato',
                                ko: '저장됨',
                                ja: '保存済み',
                                de: 'Gespeichert',
                                nl: 'Opgeslagen',
                                da: 'Gemt',
                                pt: 'Salvo',
                                es: 'Guardado',
                                ru: 'Сохранено',
                            } :
                            {
                                en: 'Save',
                                vi: 'Lưu',
                                fr: 'Sauvegarder',
                                it: 'Salva',
                                ko: '구하다',
                                ja: '保存',
                                de: 'Speichern',
                                nl: 'Redden',
                                da: 'Spare',
                                pt: 'Guardar',
                                es: 'Ahorrar',
                                ru: 'Сохранять',
                            }
                        )[lang]
                    }
                </span>}
                <span onClick={({ ctrlKey }) => {
                    let { f, s } = GetFamilyAndStyle(selectedIcon.style)
                    go(`icon/${f}/${s}/${selectedIcon.name}`, ctrlKey && 'new tab');
                }}>
                    <f-icon icon='arrow-up-right-from-square-2' i-s='outline'/>
                    {
                        {
                            en: 'More details',
                            vi: 'Thêm chi tiết',
                            fr: 'Plus de détails',
                            it: 'Maggiori dettagli',
                            ko: '자세한 내용',
                            ja: '詳細はこちら',
                            de: 'Weitere Details',
                            nl: 'Meer details',
                            da: 'Flere detaljer',
                            pt: 'Mais detalhes',
                            es: 'Más detalles',
                            ru: 'Более подробная информация',
                        }[lang]
                    }
                </span>
            </div>
            <div className={cssStyle.code}>
                <span>
                    {
                        `${
                                {
                                en: 'Code',
                                vi: 'Mã',
                                fr: 'Code',
                                it: 'Codice',
                                ko: '암호',
                                ja: 'コード',
                                de: 'Code',
                                nl: 'Code',
                                da: 'Kode',
                                pt: 'Código',
                                es: 'Código',
                                ru: 'Код',
                            }[lang]
                        } `
                    }
                    <f-icon icon='circle-info' onClick={() => notify('info', 'key(Ctrl) + bold(Click) to copy the code')}></f-icon>:
                </span>
                <Code nameless={true}>{
                    `<f-icon icon='${selectedIcon?.name}'${
                        [
                            '',
                            selectedIcon?.style != 'solid' && `i-s='${selectedIcon?.style}'`,
                            version == 'b1' && 'b1',
                        ].filter(i => typeof i == 'string').join(' ')
                    }></f-icon>`
                }</Code>
            </div>
            <div className={cssStyle.glyphs}>
                <span>{
                    {
                        en: 'Glyphs:',
                        vi: 'Glyph:',
                        fr: 'Glyphes:',
                        it: 'Glifi:',
                        ko: '글리프:',
                        ja: 'グリフ:',
                        de: 'Glyphen:',
                        nl: 'Tekens:',
                        da: 'Glyffer:',
                        pt: 'Glifos:',
                        es: 'Glifos:',
                        ru: 'Глифы:',
                    }[lang]
                }</span>
                <div>{
                    selectedIcon?.glyphs.split('').map(
                        i => <div key={i} onClick={() => {
                            navigator.clipboard.writeText(i);
                            notify('success', copiedToClipboard);
                        }}>{i}</div>
                    )
                }</div>
            </div>
            <div className={cssStyle.unicodes}>
                <span>{
                    {
                        en: 'Unicodes:',
                        vi: 'Unicode:',
                        fr: 'Unicodes:',
                        it: 'Unicode:',
                        ko: '유니코드:',
                        ja: 'ユニコード:',
                        de: 'Unicodes:',
                        nl: 'Unicodes:',
                        da: 'Unicodes:',
                        pt: 'Unicodes:',
                        es: 'Unicodes:',
                        ru: 'Юникоды:',
                    }[lang]
                }</span>
                <div>{
                    selectedIcon?.unicodes.map(
                        i => <div key={i} onClick={() => {
                            navigator.clipboard.writeText(i);
                            notify('success', copiedToClipboard);
                        }}>{i}</div>
                    )
                }</div>
            </div>
            <div className={cssStyle.categories}>
                <span>{
                    {
                        en: 'Categories:',
                        vi: 'Thể loại:',
                        fr: 'Catégories:',
                        it: 'Categorie:',
                        ko: '카테고리:',
                        ja: 'カテゴリー:',
                        de: 'Kategorien:',
                        nl: 'Categorieën:',
                        da: 'Kategorier:',
                        pt: 'Categorias:',
                        es: 'Categorías:',
                        ru: 'Категории:',
                    }[lang]
                }</span>
                <ul className='btn-list'>{
                    (selectedIcon?.categories || []).map(category => {
                        let { icon, ...texts } = webData.categories[category];
                        return <li key={category} dangerouslySetInnerHTML={{
                            __html: `${icon}<span>${texts[lang]}</span>`,
                        }} onClick={() => selectCategories([ category ])}/>
                    })
                }</ul>
            </div>
            <div className={cssStyle.download}>
                <span>{
                    {
                        en: 'Download:',
                        vi: 'Tải xuống:',
                        fr: 'Télécharger:',
                        it: 'Scaricamento:',
                        ko: '다운로드:',
                        ja: 'ダウンロード:',
                        de: 'Herunterladen:',
                        nl: 'Download:',
                        da: 'Download:',
                        pt: 'Transferir:',
                        es: 'Descargar:',
                        ru: 'Скачать:',
                    }[lang]
                }</span>
                <ul className='btn-list'>{
                    [ 'SVG', 'PNG', 'WebP' ].map(i =>
                        <li key={i} onClick={() => {
                            setType(i);
                            modal(elemById('choose-layers'), null, null, true);
                        }}>{i}</li>
                    )
                }</ul>
            </div>
        </div>
    </>
}