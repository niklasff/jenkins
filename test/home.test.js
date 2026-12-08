const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

test('Etusivu ohjaa kirjautumattoman käyttäjän kirjautumissivulle', () => {
    const homeRoute = app._router.stack.find(
        layer => layer.route?.path === '/' && layer.route.methods.get
    );
    assert.ok(homeRoute, 'Etusivun GET-reitin pitää löytyä');

    let redirectTarget;
    const response = {
        redirect(path) {
            redirectTarget = path;
        }
    };

    homeRoute.route.stack[0].handle({}, response);

    assert.equal(redirectTarget, '/auth/login');
});
