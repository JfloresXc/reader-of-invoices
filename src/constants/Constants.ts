export const SELECTORS = {
  cookieAcceptButton: 'button:has-text("Aceptar cookies")',
  nroSuminInput: '#nroSumin',
  btnIngresarRecibo: '#btnIngresarRecibo',
  btnHacerloOtroMomentoCC1: '#btnHacerloOtroMomentoCC1',
  btnDescargar: '#btnDescargar',
};

export const CONFIG = {
  luzdelSurUrl: 'https://www.luzdelsur.pe/es/DescargarRecibo',
  cookieTimeout: 5000,
  modalTimeout: 10000,
  downloadTimeout: 15000,
  delayBetweenDownloads: 3000,
};

export const UI_TEXTS = {
  title: 'Portal de Recibos de Servicios',
  subtitle: 'Descarga masiva y automatizada de recibos por número de suministro',
  dragDropText: 'Arrastra y suelta tu archivo .txt aquí, o haz clic para seleccionarlo',
  downloadBtnText: 'Iniciar Descarga',
  headlessToggleText: 'Mostrar navegador durante la descarga (Modo Headed)',
  progressTitle: 'Progreso de la Descarga',
  statusSuccess: 'Completado',
  statusError: 'Error',
  statusProcessing: 'Descargando...',
  statusWaiting: 'En espera',
};

export const SERVICES = [
  { id: 'luz-del-sur', name: 'Luz del Sur' },
  { id: 'servicio-futuro', name: 'Otro Servicio (Próximamente)' }
];

export const HELP_TEXT = {
  modalTitle: 'Instrucciones de Uso',
  intro: 'Este portal te permite automatizar la consulta y descarga de recibos en formato PDF de forma secuencial y local.',
  formatTitle: 'Formato del archivo de texto (.txt):',
  formatDesc: 'Sube un archivo de texto plano donde cada línea sea un número de suministro único, sin espacios ni caracteres especiales.',
  formatExample: 'Ejemplo del contenido de un archivo .txt:',
  exampleLines: ['1270863', '5432109', '8765432'],
  processTitle: '¿Qué esperar del proceso?',
  processSteps: [
    'El sistema levantará un navegador automatizado en segundo plano.',
    'Se consultará el sitio oficial del servicio elegido para cada suministro.',
    'Los recibos encontrados se descargarán y guardarán en la carpeta raíz del proyecto llamada "/downloads".',
    'Las descargas se ejecutan secuencialmente con pausas de 3 segundos para evitar bloqueos de seguridad.',
    'Si un suministro falla, se marcará con estado "Error" y el sistema continuará con los siguientes.'
  ]
};
