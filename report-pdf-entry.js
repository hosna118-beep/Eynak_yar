import { registerPlugin } from '@capacitor/core';

// ثبت پلِیگن PDF در پل ارتباطی Capacitor 7
const ReportSavePDF = registerPlugin('ReportSavePDF');
window.ReportSavePDF = ReportSavePDF;
