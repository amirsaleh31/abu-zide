import { RESTAURANT_INFO, getCairoTimeInfo } from '../src/data/restaurant';

interface VercelReq {
  method?: string;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
}

export default function handler(_req: VercelReq, res: VercelRes) {
  const timeInfo = getCairoTimeInfo();
  res.status(200).json({
    restaurant: RESTAURANT_INFO.name,
    timeInfo,
  });
}
