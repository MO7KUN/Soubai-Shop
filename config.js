// Central API configuration: local backend (Laragon) when running locally, production otherwise.
window.API_BASE = (function () {
    const host = window.location.hostname;
    const isLocal = host === 'localhost' || host === '127.0.0.1' || host.endsWith('.test');
    return isLocal ? 'http://e_sahara.test/api' : 'https://api.sbaishop.com/api';
})();
