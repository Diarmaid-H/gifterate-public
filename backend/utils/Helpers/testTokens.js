const testTokens = {};

export const saveTestToken = (email, token) => {
    testTokens[email] = token;
};

export const getTestToken = (email) => {
    return testTokens[email];
}

export const clearTestToken = (email) => {
    delete testTokens[email];
}