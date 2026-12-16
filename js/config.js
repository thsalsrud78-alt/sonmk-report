// Firebase 설정 — 설정 안내(README) 4단계에서 받은 값을 붙여 넣는다. 이 값은 공개돼도 괜찮다(보안은 규칙이 맡는다).
// apiKey가 비어 있으면 '체험 모드'로 돌아간다: 데이터가 이 브라우저에만 저장된다.
export const FIREBASE = {
  apiKey: 'AIzaSyCbz_QopsZRr8gEqyTrsKRToD1zDFIuaw0',
  authDomain: 'sonmk-report.firebaseapp.com',
  projectId: 'sonmk-report',
  storageBucket: 'sonmk-report.firebasestorage.app',
  messagingSenderId: '125357250481',
  appId: '1:125357250481:web:a2a86272ea96e6be0f8f90',
};

// 관리 페이지에 들어올 수 있는 구글 계정(선생님)의 지문(SHA-256). 주소 자체는 공개 코드에 두지 않는다.
// 실제 권한은 firestore.rules(선생님 주소)가 막는다. 이 값은 관리 화면을 보여 줄지 정하는 데만 쓴다.
export const TEACHER_HASH = '0272a8cd70e89373c332829446f2f6074fcb59b7e6051d6d80c7891a2f37f9f2';

// 학생 리포트 주소 (GitHub Pages). 비워 두면 지금 열린 주소를 쓴다.
export const SITE_URL = 'https://thsalsrud78-alt.github.io/sonmk-report/';
