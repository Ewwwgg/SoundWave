/// <reference types="jest" />
import { createConvexLogger } from '../convexLogger';

describe('createConvexLogger', () => {
  let logSpy: jest.SpyInstance;
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;
  let debugSpy: jest.SpyInstance;

  beforeEach(() => {
    logSpy = jest.spyOn(console, 'log').mockImplementation(() => undefined);
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => undefined);
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => undefined);
    debugSpy = jest.spyOn(console, 'debug').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('не викликає console.error на очікуваних помилках входу та реєстрації', () => {
    const logger = createConvexLogger();
    logger.error('[CONVEX A(auth:signIn)] Server Error: InvalidAccountId\n  Called by client');
    logger.error('[CONVEX A(auth:signIn)] Server Error: InvalidSecret\n  Called by client');
    logger.error('[CONVEX A(auth:signIn)] Server Error: Account user@example.com already exists');
    logger.error('[CONVEX A(auth:signIn)] Server Error: TooManyFailedAttempts');
    logger.error('[CONVEX A(auth:signIn)] Server Error: Некоректна email-адреса');
    logger.error(
      '[CONVEX A(auth:signIn)] Server Error\nUncaught Error: InvalidAccountId\n\n  Called by client',
    );

    expect(errorSpy).not.toHaveBeenCalled();
    expect(logSpy).toHaveBeenCalledTimes(6);
  });

  it('залишає console.error для інших помилок', () => {
    const logger = createConvexLogger();
    logger.error('[CONVEX Q(shows:home)] Server Error: Database unavailable');
    logger.error('[CONVEX M(favorites:toggle)] Server Error: Потрібно увійти в акаунт');
    logger.error('Failed to authenticate: "bad token", check your server auth config');

    expect(errorSpy).toHaveBeenCalledTimes(3);
    expect(logSpy).not.toHaveBeenCalled();
  });

  it('передає звичайні логи, попередження та verbose-повідомлення', () => {
    const logger = createConvexLogger({ verbose: true });
    logger.log('log');
    logger.warn('warn');
    logger.logVerbose('verbose');

    expect(logSpy).toHaveBeenCalledWith('log');
    expect(warnSpy).toHaveBeenCalledWith('warn');
    expect(debugSpy).toHaveBeenCalledWith('verbose');
  });

  it('не виводить verbose-повідомлення без verbose-режиму', () => {
    const logger = createConvexLogger();
    logger.logVerbose('verbose');

    expect(debugSpy).not.toHaveBeenCalled();
  });
});
