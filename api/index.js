/*
 * @Author: Marshall
 * @Date: 2025-02-10 10:15:25
 * @LastEditors: Marshall
 * @LastEditTime: 2025-02-17 17:12:17
 * @Description:
 * @FilePath: /tsib-mobile-front/src/api/index.js
 */
import * as login from './modules/login';
import * as common from './modules/common';
import * as home from './modules/home';
import * as aiSearch from './modules/ai-search';
import * as deviceCard from './modules/device-card';
import * as todo from './modules/todo';
import * as energy from './modules/energy';
import * as shiftHandover from './modules/shift-handover';
import * as scan from './modules/scan';
import * as production from './modules/production';
import * as trainingRecords from './modules/training-records';
import * as learningCenter from './modules/learning-center';
import * as onlineCourse from './modules/online-course';
import * as gradingTask from './modules/grading-task';
import * as productionMonitor from './modules/production-monitor';
import * as report from './modules/report';
import * as maintenance from './modules/maintenance';
import * as hiddenDanger from './modules/hidden-danger';
import * as illegalRegistration from './modules/illegal-registration';
import * as hazardGovernance from './modules/hazard-governance';
import * as repair from './modules/repair';
import * as deviceAlarm from './modules/device-alarm';
import * as deviceLedger from './modules/device-ledger';
import * as statAnalysis from './modules/stat-analysis';
import * as patrol from './modules/patrol';
import * as inspectionTask from './modules/inspection-task';
import * as quality from './modules/quality';

export const API = {
  login,
  common,
  home,
  aiSearch,
  deviceCard,
  todo,
  energy,
  shiftHandover,
  scan,
  production,
  learningCenter,
  onlineCourse,
  gradingTask,
  trainingRecords,
  productionMonitor,
  report,
  maintenance,
  hiddenDanger,
  illegalRegistration,
  hazardGovernance,
  repair,
  deviceAlarm,
  deviceLedger,
  statAnalysis,
  patrol,
  inspectionTask,
  quality,
};

const install = function (app) {
  if (install.installed) {
    return (install.installed = true);
  }
  Object.defineProperties(app.config.globalProperties, {
    $API: {
      get() {
        return API;
      },
    },
  });
};

export default { install };
