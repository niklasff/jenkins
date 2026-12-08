const test = require('node:test');
const assert = require('node:assert/strict');
const app = require('../app');

const adminRoute = app._router.stack.find(
    layer => layer.route?.path === '/admin' && layer.route.methods.get
);
assert.ok(adminRoute, 'Ylläpitosivun GET-reitin pitää löytyä');
const handleAdmin = adminRoute.route.stack[0].handle;

test('Tavallinen käyttäjä saa ylläpitosivulta vastauksen 403', () => {
    let statusCode;
    const response = {
        status(code) {
            statusCode = code;
            return this;
        },
        send() {}
    };

    handleAdmin({ user: { username: 'lukija' } }, response);

    assert.equal(statusCode, 403);
});

test('Ylläpitäjä näkee admin-sivun', () => {
    const user = { username: 'admin' };
    let renderedView;
    const response = {
        render(view, data) {
            renderedView = view;
            assert.equal(data.user, user);
        }
    };

    handleAdmin({ user }, response);

    assert.equal(renderedView, 'admin');
});
