export type Lang = 'EN' | 'ES';
export type ZipperColor = 'BLACK' | 'RED';

export interface Reservation {
  id: string;
  createdAt: string;
  name: string;
  email: string;
  phone: string;
  units: number;
  color?: ZipperColor;
  estimatedTotal?: number;
  city: string;
  lang: Lang;
}

export function calculatePricing(units: number): { total: number; savings: number } {
  const n = Math.max(1, Math.floor(Number(units) || 1));
  const packs3 = Math.floor(n / 3);
  const rem = n % 3;
  const total = Math.round((packs3 * 44.99 + (rem === 2 ? 33.99 : rem === 1 ? 19.99 : 0)) * 100) / 100;
  const regularTotal = Math.round(n * 19.99 * 100) / 100;
  const savings = Math.max(0, Math.round((regularTotal - total) * 100) / 100);
  return { total, savings };
}

export function formatEur(amount: number): string {
  return `${amount.toFixed(2).replace('.', ',')} €`;
}

export const TRANSLATIONS = {
  EN: {
    page_title: 'Cortina Antipolvo — Zipper Dust Barrier Door & Containment System',
    nav_compare: 'Before & After',
    nav_zipper: 'Zipper',
    nav_specs: 'Specs',
    nav_pricing: 'Pricing',
    nav_install: 'Installation',
    nav_cta: 'Join Waitlist',

    hero_kicker: 'Dust Containment System · Reusable Heavy-Duty PVC',
    hero_title: 'Keep renovation dust inside the work zone.',
    hero_lead:
      "A clear, heavy-duty PVC zipper dust barrier door for home remodeling, drywall, and painting. Installs quickly with included double-sided and painter's tape for convenient, effective closure and clean removal.",
    hero_cta_primary: 'Reserve on Waitlist',
    hero_cta_secondary: 'View Specifications',
    hero_stat_1: 'Door size (approx. 4 ft × 7.2 ft)',
    hero_stat_2: "Painter's tape roll included",
    hero_stat_3: 'Double-sided tape roll included',
    hero_caption_left: 'Dust Barrier Door · Double-sided zipper',

    ba_kicker: '01. Effective Dust Containment',
    ba_title: 'Separate dusty remodeling from everyday living spaces.',
    ba_lead:
      'Drywall sanding, scraping, and paint prep spread fine debris far beyond one room. A transparent PVC barrier provides an effective physical shield while keeping natural light flowing between rooms.',
    ba_note:
      'Designed as an effective physical barrier against dust, drywall debris, and paint particles during active renovation work.',
    ba_sanding_caption: 'Active floor sanding contained behind the closed zipper door.',
    prob_title: 'The problem with open doorways',
    prob_desc:
      'Sanding dust and paint particles drift onto sofas, kitchen counters, and clean floors in minutes, doubling post-project cleanup time.',
    sol_title: 'Clear protection with convenient access',
    sol_desc:
      'Heavy-duty reusable PVC acts as an effective dust barrier while letting you monitor work clearly and step through whenever needed.',

    zip_kicker: '02. Double-Sided Smooth-Glide Zipper',
    zip_title: 'Open smoothly from either side. Close in seconds.',
    zip_lead:
      'The central double-sided zipper glides smoothly along the PVC barrier for hands-friendly entry with tools, materials, or ladders.',
    zip_mode_closed: 'Closed barrier',
    zip_mode_open: 'Open access',
    zip_caption_closed: 'Closed · Effective physical barrier',
    zip_caption_open: 'Open · Convenient walk-through entry',
    zip_feat_1_t: 'Double-sided pull tabs',
    zip_feat_1_d: 'Operate the zipper effortlessly from inside the work area or from the clean side of the doorway.',
    zip_feat_2_t: 'Convenient and effective closure',
    zip_feat_2_d:
      'Smooth-glide teeth provide a reliable physical closure that helps keep airborne dust and drywall debris contained between rooms.',
    zip_feat_3_t: 'Reusable heavy-duty PVC',
    zip_feat_3_d: 'Thick, clear PVC construction resists tearing and folds flat for storage across multiple painting and remodeling jobs.',

    inst_kicker: '03. Fast Installation & Versatile Fit',
    inst_title: 'Three straightforward steps from box to protected room.',
    inst_lead:
      "Every unit includes both 10 m double-sided adhesive tape for secure mounting and 20 m painter's tape for easy, residue-free removal on finished doorframes.",
    step_1_t: 'Tape the doorframe',
    step_1_d:
      "Apply the included painter's tape (20 m) for residue-free removal, or use the double-sided tape (10 m) for extra-firm hold.",
    step_2_t: 'Press edges and corners',
    step_2_d: 'Smooth the clear PVC sheet around the top and sides of the frame for a tidy, effective physical dust barrier.',
    step_3_t: 'Work cleanly and reuse',
    step_3_d: 'Step through using the smooth double-sided zipper and peel off cleanly when the renovation finishes.',

    spaces_kicker: 'Ideal Scenarios',
    spaces_title: 'Built for real homes under active renovation.',
    spaces_lead: 'The minimalist clear profile fits standard residential doorways without blocking daylight or sightlines.',
    sc_1_t: 'Kitchens',
    sc_1_d: 'Help shield cabinets, countertops, and appliances from tile cutting and sanding dust.',
    sc_2_t: 'Living rooms',
    sc_2_d: 'Keep sofas, rugs, and electronics separate from adjacent drywall or flooring projects.',
    sc_3_t: 'Bathrooms',
    sc_3_d: 'Contain plaster, mortar, and paint particles inside compact wet-area renovations.',
    sc_4_t: 'Hallways',
    sc_4_d: 'Partition active corridors quickly while preserving convenient two-way pass-through access.',

    specs_kicker: '04. Technical Data Sheet',
    specs_title: 'Dimensions, materials, and package contents.',
    specs_lead: 'Exact factory specifications for every Dust Barrier Door kit included in the first production batch.',
    sp_name_k: 'Product Name',
    sp_name_v: 'Dust Barrier Door — Temporary Zippered PVC Dust Containment System for Remodeling',
    sp_mat_k: 'Material',
    sp_mat_v: 'Heavy-duty, high-quality reusable PVC engineered for extended use with a clean, simple profile',
    sp_func_k: 'Primary Function',
    sp_func_v: 'Transparent physical barrier against dust, drywall debris, and paint particles',
    sp_zip_k: 'Zipper Access',
    sp_zip_v: 'Smooth-glide central zipper opening from both sides for convenient, effective closure',
    sp_inst_k: 'Installation & Removal',
    sp_inst_v: "Residue-free removal using included painter's tape or secure mounting with included double-sided tape",
    sp_use_k: 'Usage Scenarios',
    sp_use_v: 'Home remodeling, painting, and drywall work in kitchens, bathrooms, living rooms, and hallways',
    sp_color_k: 'Zipper Colors',
    sp_color_v: 'Available in Black or Red heavy-duty zipper',
    color_label: 'Zipper color',
    color_black: 'Black',
    color_red: 'Red',
    alt_kit_black: 'Folded transparent PVC dust barrier door kit with black zipper and both mounting tape rolls',
    alt_kit_red: 'Folded transparent PVC dust barrier door kit with red zipper and both mounting tape rolls',
    dim_col_item: 'Component',
    dim_col_metric: 'Metric',
    dim_col_imperial: 'Imperial (Approx.)',
    dim_r1_item: 'Dust Barrier Door',
    dim_r2_item: "Painter's Tape",
    dim_r2_m: '1 roll · 20 m',
    dim_r3_item: 'Double-Sided Adhesive Tape',
    dim_r3_m: '1 roll · 10 m',

    pkg_title: 'Package Contents',
    pkg_sub: 'Included with every 1 unit ordered:',
    pkg_i1_t: 'Dust Barrier Door',
    pkg_i1_d: '1.2 m × 2.2 m reusable clear PVC sheet with double-sided zipper',
    pkg_i2_t: 'Double-sided adhesive tape roll',
    pkg_i2_d: '10 m (32.81 ft approx.) for secure doorframe mounting',
    pkg_i3_t: "Painter's tape roll",
    pkg_i3_d: '20 m (65.62 ft approx.) for easy, residue-free removal',
    legal_1: 'Note: Product color may vary slightly due to lighting conditions and individual screen settings.',
    legal_2: 'Minor dimensional variations may occur as a result of manual measurement.',

    pr_kicker: '05. Retail Pricing',
    pr_title: 'Simple pack pricing for single rooms or full renovations.',
    pr_lead:
      'Every option includes the 1.2 m × 2.2 m clear PVC zipper barrier door plus both mounting tape rolls per unit. No payment is taken on the waitlist.',
    pr_t1_kicker: 'Standard',
    pr_t1_name: '1 Unit',
    pr_t1_meta: '19,99 € per unit · Single doorway',
    pr_t1_cta: 'Select 1 unit',
    pr_t2_kicker: 'Kitchen + Living Room',
    pr_t2_name: '2-Unit Pack',
    pr_t2_meta: '17,00 € per unit · Save 5,99 €',
    pr_t2_cta: 'Select 2-unit pack',
    pr_t3_kicker: 'Full Renovation · Best Value',
    pr_t3_name: '3-Unit Pack',
    pr_t3_meta: '15,00 € per unit · Save 14,98 €',
    pr_t3_cta: 'Select 3-unit pack',
    pr_inc_door: 'Dust Barrier Doors',
    pr_inc_double: 'Double-sided tape (10 m)',
    pr_inc_painter: "Painter's tape (20 m)",

    wl_kicker: '06. Priority Waitlist',
    wl_title: 'Reserve your Dust Barrier Door kits before launch.',
    wl_lead: 'Leave your details and preferred quantity to secure priority allocation from our upcoming batch. No payment is collected on this form.',
    wl_summary_title: 'Your selected kit equivalent',
    wl_sum_doors: 'Dust Barrier Doors (1.2 m × 2.2 m)',
    wl_sum_double: 'Double-sided tape rolls (10 m each)',
    wl_sum_painter: "Painter's tape rolls (20 m each)",
    wl_sum_total: 'Estimated total',
    wl_save: 'save',

    form_heading: 'Join the waitlist',
    form_sub: 'Instant reservation confirmation ticket generated on submit.',
    f_name: 'Full name',
    f_email: 'Email address',
    f_phone: 'Phone number',
    f_units: 'Number of units',
    f_city: 'City',
    ph_name: 'Alex Morgan',
    ph_email: 'alex@example.com',
    ph_phone: '+1 555 010 2030',
    ph_city: 'Austin',
    f_submit: 'Reserve Waitlist Spot',
    f_submitting: 'Saving reservation…',
    f_note: 'Active reservation language (EN) will be recorded automatically.',

    tk_ref_label: 'Waitlist Reservation Ticket',
    tk_confirmed: 'Your waitlist reservation has been recorded. We will contact you when stock opens.',
    tk_rolls_label: 'Included tape rolls',
    tk_date_label: 'Timestamp',
    tk_print: 'Print Ticket',
    tk_new: 'New Reservation',

    footer_copy: '© 2027 Cortina Antipolvo. Dust Containment System.',
    footer_notice: 'Color may vary slightly by lighting and screen; minor manual measurement tolerances apply.',

    err_name: 'Please enter your full name.',
    err_email: 'Please enter a valid email address.',
    err_phone: 'Please enter a valid phone number.',
    err_city: 'Please enter your city.',
    err_server: 'Could not save your reservation. Please try again in a moment.',

    alt_logo: 'Cortina Antipolvo brand logo',
    alt_hero: 'Clear heavy-duty PVC zipper dust barrier door mounted on a studio doorframe',
    alt_before_after: 'Before and after comparison showing dusty remodeling room versus clean living room protected by dust barrier door',
    alt_sanding: 'Worker sanding inside a room behind the closed transparent PVC dust barrier door',
    alt_worker_entering: 'Contractor stepping through the opened zipper dust barrier doorway',
    alt_zipper_macro: 'Close-up macro photograph of the black heavy-duty zipper and metal pull slider',
    alt_taping: 'Installer applying included tape along the dust barrier doorway',
    alt_tape_detail: 'Hand pressing masking tape neatly into the top corner of a white doorframe',
    alt_sealed: 'Frontal view of a completed sealed dust barrier door protecting the room behind',
    alt_spaces: 'Collage showing the clear dust barrier door installed in a kitchen, living room, and hallway',
  },

  ES: {
    page_title: 'Cortina Antipolvo — Puerta Barrera de Polvo con Cremallera',
    nav_compare: 'Comparativa',
    nav_zipper: 'Cremallera',
    nav_specs: 'Ficha',
    nav_pricing: 'Precios',
    nav_install: 'Instalación',
    nav_cta: 'Unirse',

    hero_kicker: 'Sistema de Contención de Polvo · PVC Resistente Reutilizable',
    hero_title: 'Deja el polvo de la reforma dentro de la obra.',
    hero_lead:
      'Puerta antipolvo transparente de PVC resistente con cremallera para reformas, paneles de yeso y pintura. Instalación sencilla con cinta de doble cara y cinta de pintor incluidas para un cierre cómodo y eficaz y retirada sin residuos.',
    hero_cta_primary: 'Reservar en lista de espera',
    hero_cta_secondary: 'Ver ficha técnica',
    hero_stat_1: 'Barrera (aprox. 4 pies × 7,2 pies)',
    hero_stat_2: 'Rollo de cinta de pintor incluido',
    hero_stat_3: 'Rollo de cinta doble cara incluido',
    hero_caption_left: 'Puerta antipolvo · Cremallera bilateral',

    ba_kicker: '01. Contención Eficaz de Polvo',
    ba_title: 'Separa el polvo de la reforma de los espacios habitables.',
    ba_lead:
      'El lijado de paneles de yeso y la preparación de pintura dispersan residuos finos por toda la vivienda. Esta barrera física transparente ofrece protección eficaz dejando pasar la luz natural.',
    ba_note:
      'Diseñada como barrera física eficaz frente al polvo, restos de paneles de yeso y partículas de pintura durante la reforma.',
    ba_sanding_caption: 'Lijado de suelo contenido detrás de la puerta con cremallera cerrada.',
    prob_title: 'El problema de los pasos abiertos',
    prob_desc:
      'El polvo del lijado y las partículas de pintura se depositan en sofás, encimeras y suelos limpios en cuestión de minutos.',
    sol_title: 'Protección transparente y acceso cómodo',
    sol_desc:
      'El PVC resistente y reutilizable actúa como una barrera eficaz contra el polvo mientras ves la obra y entras cuando lo necesitas.',

    zip_kicker: '02. Cremallera de Fácil Deslizamiento',
    zip_title: 'Abre con suavidad por ambos lados. Cierra en segundos.',
    zip_lead:
      'La cremallera central bilateral se desliza con suavidad sobre la lámina de PVC para permitir un acceso cómodo con herramientas o materiales.',
    zip_mode_closed: 'Barrera cerrada',
    zip_mode_open: 'Acceso abierto',
    zip_caption_closed: 'Cerrada · Barrera física eficaz',
    zip_caption_open: 'Abierta · Paso cómodo bidireccional',
    zip_feat_1_t: 'Apertura por ambos lados',
    zip_feat_1_d: 'Acciona el cierre cómodamente tanto desde la zona de obra como desde la estancia protegida.',
    zip_feat_2_t: 'Cierre cómodo y eficaz',
    zip_feat_2_d:
      'Dientes de fácil deslizamiento que ofrecen un cierre eficaz para ayudar a retener polvo y restos de paneles de yeso.',
    zip_feat_3_t: 'PVC resistente reutilizable',
    zip_feat_3_d: 'Fabricada en PVC de alta calidad diseñado para uso prolongado y plegado sencillo entre distintas reformas.',

    inst_kicker: '03. Instalación Sencilla y Uso Versátil',
    inst_title: 'Tres pasos simples desde la caja hasta la puerta protegida.',
    inst_lead:
      'Cada unidad incluye 10 m de cinta adhesiva de doble cara para adhesión segura y 20 m de cinta de pintor para retirada sin residuos.',
    step_1_t: 'Coloca la cinta en el marco',
    step_1_d:
      'Usa la cinta de pintor incluida (20 m) para retirar sin residuos, o la cinta de doble cara (10 m) para fijación segura.',
    step_2_t: 'Fija esquinas y bordes',
    step_2_d: 'Asegura la cubierta de PVC transparente a lo largo del marco para formar una barrera física eficaz.',
    step_3_t: 'Trabaja limpio y reutiliza',
    step_3_d: 'Accede con la cremallera bilateral y retírala fácilmente al terminar la obra.',

    spaces_kicker: 'Escenarios de Uso',
    spaces_title: 'Pensada para viviendas reales en reforma.',
    spaces_lead: 'Su estilo sencillo y transparente encaja en marcos estándar sin bloquear la luz ni la visibilidad.',
    sc_1_t: 'Cocinas',
    sc_1_d: 'Ayuda a proteger muebles, encimeras y electrodomésticos del polvo de corte y lijado.',
    sc_2_t: 'Salas de estar',
    sc_2_d: 'Separa sofás, alfombras y equipos electrónicos de trabajos en tabiquería o suelos.',
    sc_3_t: 'Baños',
    sc_3_d: 'Contiene yeso, mortero y partículas de pintura en renovaciones de estancias húmedas.',
    sc_4_t: 'Pasillos',
    sc_4_d: 'Divide zonas de paso rápidamente manteniendo acceso bidireccional cómodo.',

    specs_kicker: '04. Ficha Técnica',
    specs_title: 'Medidas, materiales y contenido del paquete.',
    specs_lead: 'Datos reales de fabricación de cada unidad del primer lote de producción.',
    sp_name_k: 'Nombre del artículo',
    sp_name_v: 'Puerta antipolvo — Sistema de Contención de Polvo en PVC resistente con cremallera para remodelación',
    sp_mat_k: 'Material',
    sp_mat_v: 'PVC resistente y de alta calidad, reutilizable, diseñado para uso prolongado y estilo sencillo',
    sp_func_k: 'Función principal',
    sp_func_v: 'Barrera física transparente contra polvo, restos de paneles de yeso y partículas de pintura',
    sp_zip_k: 'Cremallera y acceso',
    sp_zip_v: 'Cremallera de fácil deslizamiento con apertura por ambos lados para un cierre cómodo y eficaz',
    sp_inst_k: 'Instalación y retirada',
    sp_inst_v: 'Retirada sin residuos con cinta de pintor incluida o adhesión segura con cinta de doble cara',
    sp_use_k: 'Escenarios de uso',
    sp_use_v: 'Reformas del hogar, pintura y trabajos de paneles de yeso en cocinas, baños, salas de estar y pasillos',
    sp_color_k: 'Colores de cremallera',
    sp_color_v: 'Disponible con cremallera resistente en negro o rojo',
    color_label: 'Color de cremallera',
    color_black: 'Negro',
    color_red: 'Rojo',
    alt_kit_black: 'Kit plegado de puerta barrera antipolvo en PVC transparente con cremallera negra y ambos rollos de cinta',
    alt_kit_red: 'Kit plegado de puerta barrera antipolvo en PVC transparente con cremallera roja y ambos rollos de cinta',
    dim_col_item: 'Componente',
    dim_col_metric: 'Sistema métrico',
    dim_col_imperial: 'Pulgadas / pies (aprox.)',
    dim_r1_item: 'Barrera antipolvo',
    dim_r2_item: 'Cinta de pintor',
    dim_r2_m: '1 rollo · 20 m',
    dim_r3_item: 'Cinta adhesiva de doble cara',
    dim_r3_m: '1 rollo · 10 m',

    pkg_title: 'Contenido del paquete',
    pkg_sub: 'Incluido por cada 1 unidad:',
    pkg_i1_t: 'Puerta de barrera contra el polvo',
    pkg_i1_d: '1,2 m × 2,2 m en PVC transparente reutilizable con cremallera bilateral',
    pkg_i2_t: 'Rollo de cinta adhesiva de doble cara',
    pkg_i2_d: '10 m (32,81 pies aprox.) para adhesión segura en el marco',
    pkg_i3_t: 'Rollo de cinta de pintor',
    pkg_i3_d: '20 m (65,62 pies aprox.) para retirada sencilla y sin residuos',
    legal_1: 'Aviso: El color del producto puede variar ligeramente según la iluminación y la configuración de la pantalla.',
    legal_2: 'Pueden existir pequeñas diferencias en las dimensiones debido a la medición manual.',

    pr_kicker: '05. Precios de Venta',
    pr_title: 'Packs claros para una estancia o una reforma completa.',
    pr_lead:
      'Todas las opciones incluyen la puerta barrera antipolvo de PVC con cremallera (1,2 m × 2,2 m) y ambos rollos de cinta por unidad. No se realiza ningún cobro en la lista de espera.',
    pr_t1_kicker: 'Estándar',
    pr_t1_name: '1 unidad',
    pr_t1_meta: '19,99 € por unidad · Una puerta',
    pr_t1_cta: 'Elegir 1 unidad',
    pr_t2_kicker: 'Cocina + salón',
    pr_t2_name: 'Pack 2 unidades',
    pr_t2_meta: '17,00 € por unidad · Ahorras 5,99 €',
    pr_t2_cta: 'Elegir pack de 2',
    pr_t3_kicker: 'Reforma completa · Mejor valor',
    pr_t3_name: 'Pack 3 unidades',
    pr_t3_meta: '15,00 € por unidad · Ahorras 14,98 €',
    pr_t3_cta: 'Elegir pack de 3',
    pr_inc_door: 'Puertas antipolvo',
    pr_inc_double: 'Cinta doble cara (10 m)',
    pr_inc_painter: 'Cinta de pintor (20 m)',

    wl_kicker: '06. Lista de Espera Prioritaria',
    wl_title: 'Reserva tus unidades antes del lanzamiento.',
    wl_lead: 'Déjanos tus datos y el número de unidades para asignar prioridad en el próximo lote. No se realiza ningún cobro en este formulario.',
    wl_summary_title: 'Equivalencia de tu selección',
    wl_sum_doors: 'Puertas antipolvo (1,2 m × 2,2 m)',
    wl_sum_double: 'Rollos de cinta doble cara (10 m c/u)',
    wl_sum_painter: 'Rollos de cinta de pintor (20 m c/u)',
    wl_sum_total: 'Total estimado',
    wl_save: 'ahorras',

    form_heading: 'Apuntarse a la lista de espera',
    form_sub: 'Generación instantánea del ticket de reserva al enviar.',
    f_name: 'Nombre completo',
    f_email: 'Correo electrónico',
    f_phone: 'Teléfono',
    f_units: 'Número de unidades',
    f_city: 'Ciudad',
    ph_name: 'Carlos Navarro',
    ph_email: 'carlos@ejemplo.es',
    ph_phone: '+34 600 123 456',
    ph_city: 'Madrid',
    f_submit: 'Confirmar reserva en lista',
    f_submitting: 'Guardando reserva…',
    f_note: 'El idioma activo de la reserva (ES) se registrará automáticamente.',

    tk_ref_label: 'Ticket de Reserva en Lista de Espera',
    tk_confirmed: 'Tu reserva ha quedado registrada. Te avisaremos en cuanto haya stock disponible.',
    tk_rolls_label: 'Rollos incluidos',
    tk_date_label: 'Fecha y hora',
    tk_print: 'Imprimir ticket',
    tk_new: 'Nueva reserva',

    footer_copy: '© 2027 Cortina Antipolvo. Sistema de Contención de Polvo.',
    footer_notice: 'El color puede variar según la luz y la pantalla; posibles variaciones menores por medición manual.',

    err_name: 'Introduce tu nombre completo.',
    err_email: 'Introduce un correo electrónico válido.',
    err_phone: 'Introduce un teléfono de contacto válido.',
    err_city: 'Introduce tu ciudad.',
    err_server: 'No se pudo guardar la reserva. Inténtalo de nuevo en unos segundos.',

    alt_logo: 'Logotipo de Cortina Antipolvo',
    alt_hero: 'Puerta barrera de polvo transparente en PVC con cremallera montada en estudio oscuro',
    alt_before_after: 'Comparativa antes y después mostrando estancia con polvo frente a salón limpio protegido por la puerta barrera',
    alt_sanding: 'Operario lijando dentro de una habitación detrás de la barrera antipolvo de PVC transparente cerrada',
    alt_worker_entering: 'Operario entrando por la cremallera abierta de la puerta barrera antipolvo',
    alt_zipper_macro: 'Primer plano macro de la cremallera negra resistente y el tirador metálico',
    alt_taping: 'Instalador colocando cinta adhesiva incluida en el marco de la puerta barrera',
    alt_tape_detail: 'Mano fijando cuidadosamente la cinta de pintor en la esquina de un marco blanco',
    alt_sealed: 'Vista frontal de la puerta barrera antipolvo sellada protegiendo la estancia',
    alt_spaces: 'Collage de la puerta barrera antipolvo instalada en cocina, salón y pasillo',
  },
} as const;
