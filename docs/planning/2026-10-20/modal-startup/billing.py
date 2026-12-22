"""Read delayed hourly provider charges; absence is not zero cost."""
import asyncio
import json
from datetime import datetime, timezone
from pathlib import Path

from google.protobuf.timestamp_pb2 import Timestamp
from modal.client import _Client
from modal_proto import api_pb2


async def main():
    now = datetime.now(timezone.utc)
    begin, end = Timestamp(), Timestamp()
    begin.FromDatetime(now.replace(hour=0, minute=0, second=0, microsecond=0))
    end.FromDatetime(now)
    request = api_pb2.WorkspaceBillingReportRequest(start_timestamp=begin, end_timestamp=end, resolution='h')
    client = await _Client.from_env()
    rows, count = [], 0
    async for row in client.stub.WorkspaceBillingReport.unary_stream(request):
        count += 1
        if row.description.startswith(('speechrelay-startup-', 'speechrelay-experiment-')):
            rows.append({'description': row.description, 'cost': row.cost, 'interval': str(row.interval)})
    result = {'queried_utc': now.isoformat(), 'resolution': 'h', 'total_report_rows': count,
              'experiment_rows': rows, 'interpretation': 'Missing billing rows do not establish zero cost.'}
    Path(__file__).with_name('billing-final.json').write_text(json.dumps(result, indent=2) + '\n')
    print('Billing rows:', count, 'matching experiment rows:', len(rows))

asyncio.run(main())
