import { isBodyId } from '../data/bodies';
import type {
  AerobrakingMode,
  CoreError,
  MissionRequest,
  Result,
} from '../types';
import { err, ok } from '../types';

const VALID_AEROBRAKING = new Set<string>(['off', 'landing', 'capture']);

function encodeBool(value: boolean): string {
  return value ? '1' : '0';
}

function parseBoolParam(key: string, raw: string): Result<boolean, CoreError> {
  if (raw === '1' || raw === 'true') {
    return ok(true);
  }
  if (raw === '0' || raw === 'false') {
    return ok(false);
  }
  return err({
    code: 'INVALID_QUERY_PARAM',
    messagePtBr: `Parametro booleano invalido em "${key}": "${raw}".`,
    details: { param: key, value: raw },
  });
}

export function serializeMissionToQuery(request: MissionRequest): string {
  const params = new URLSearchParams();
  params.set('from', request.originBodyId);
  params.set('to', request.destinationBodyId);
  params.set('launch', encodeBool(request.includeLaunch));
  params.set('land', encodeBool(request.includeLanding));
  params.set('ret', encodeBool(request.includeReturn));
  params.set('aero', request.aerobraking);
  params.set('opm', encodeBool(request.includeOpm));
  return params.toString();
}

export function parseMissionFromQuery(
  query: string,
): Result<Partial<MissionRequest>, CoreError> {
  const trimmed = query.startsWith('?') ? query.slice(1) : query;
  if (!trimmed) {
    return ok({});
  }

  const params = new URLSearchParams(trimmed);
  const parsed: {
    originBodyId?: MissionRequest['originBodyId'];
    destinationBodyId?: MissionRequest['destinationBodyId'];
    includeLaunch?: boolean;
    includeLanding?: boolean;
    includeReturn?: boolean;
    aerobraking?: AerobrakingMode;
    includeOpm?: boolean;
  } = {};

  const from = params.get('from');
  if (from !== null) {
    if (!isBodyId(from)) {
      return err({
        code: 'INVALID_QUERY_PARAM',
        messagePtBr: `Corpo de origem invalido na URL: "${from}".`,
        details: { param: 'from', value: from },
      });
    }
    parsed.originBodyId = from;
  }

  const to = params.get('to');
  if (to !== null) {
    if (!isBodyId(to)) {
      return err({
        code: 'INVALID_QUERY_PARAM',
        messagePtBr: `Corpo de destino invalido na URL: "${to}".`,
        details: { param: 'to', value: to },
      });
    }
    parsed.destinationBodyId = to;
  }

  const launch = params.get('launch');
  if (launch !== null) {
    const res = parseBoolParam('launch', launch);
    if (!res.ok) return res;
    parsed.includeLaunch = res.value;
  }

  const land = params.get('land');
  if (land !== null) {
    const res = parseBoolParam('land', land);
    if (!res.ok) return res;
    parsed.includeLanding = res.value;
  }

  const ret = params.get('ret');
  if (ret !== null) {
    const res = parseBoolParam('ret', ret);
    if (!res.ok) return res;
    parsed.includeReturn = res.value;
  }

  const aero = params.get('aero');
  if (aero !== null) {
    if (!VALID_AEROBRAKING.has(aero)) {
      return err({
        code: 'INVALID_QUERY_PARAM',
        messagePtBr: `Modo de aerobraking invalido na URL: "${aero}".`,
        details: { param: 'aero', value: aero },
      });
    }
    parsed.aerobraking = aero as AerobrakingMode;
  }

  const opm = params.get('opm');
  if (opm !== null) {
    const res = parseBoolParam('opm', opm);
    if (!res.ok) return res;
    parsed.includeOpm = res.value;
  }

  return ok(parsed);
}
