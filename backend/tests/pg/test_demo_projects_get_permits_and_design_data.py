# DDC-CWICR-OE: DataDrivenConstruction · OpenConstructionERP
"""​‌‍⁠​‌‍⁠​‌‍⁠​‌‍⁠Every demo project gets its permits and design data through the normal install, with no warning.

The permits and design seeders write through services that refuse a live change to a binding
frame. The governance story binds the frame first, so these projects used to log a skipped
seed and stay empty. The enrichment now records their history under ``RECORDING_DEMO_HISTORY``.

The original file held this as a single test that installed and enriched every project in the
registry before asserting anything. That made one test's runtime the whole job's ceiling: it
carried its own 1500s marker while the dialect job that runs it is capped at 30 minutes, so
one slow project could consume the entire lane and hide every other failure. It is now
parametrized one project per case: each case installs and enriches exactly one project into
its own fresh database and asserts that project's rows and warnings. Coverage is identical
(the same registry, the same install/enrich path, the same permits/design assertion, the same
no-warning assertion, the same history-flag assertion); a failure now names its project instead
of arriving after all of them, and no single case can approach the old ceiling.
"""

from __future__ import annotations

import logging
import uuid

import pytest
from sqlalchemy import select

from app.core.demo_history import RECORDING_DEMO_HISTORY
from app.core.demo_projects import DEMO_TEMPLATES
from tests.pg.test_every_pack_installs import fresh_db, pack_template_url  # noqa: F401  (fixtures)

pytestmark = pytest.mark.asyncio

_WATCHED = (
    "app.modules.permits",
    "app.modules.design_management",
    "app.core.demo_enrichment",
    "app.core.demo_projects",
)

# One case per demo project in the registry. Sorted for stable test ids; the registry is
# merged from the built-in templates and the demo_packs/ files at import time, so this is
# the full set the normal install can reach, not a subset.
_DEMO_IDS = tuple(sorted(DEMO_TEMPLATES))


@pytest.mark.parametrize("demo_id", _DEMO_IDS, ids=_DEMO_IDS)
@pytest.mark.timeout(1500)
async def test_demo_project_gets_permits_and_design_rows(demo_id, fresh_db, caplog) -> None:  # noqa: F811
    from app.core.demo_enrichment import enrich_projects
    from app.core.demo_projects import install_demo_project
    from app.modules.design_management.models import DesignSetup
    from app.modules.permits.models import PermitRoadmap

    caplog.set_level(logging.INFO)
    factory = fresh_db

    async with factory() as s:
        res = await install_demo_project(s, demo_id)
        await s.commit()
    pid = uuid.UUID(str(res["project_id"]))

    await enrich_projects([pid])

    async with factory() as s:
        roadmap_project_id = await s.scalar(select(PermitRoadmap.project_id).where(PermitRoadmap.project_id == pid))
        setup_project_id = await s.scalar(select(DesignSetup.project_id).where(DesignSetup.project_id == pid))
    assert roadmap_project_id is not None, f"{demo_id}: no permit roadmap was recorded"
    assert setup_project_id is not None, f"{demo_id}: no design setup was recorded"

    warnings = [
        f"{r.name}: {r.getMessage()}"
        for r in caplog.records
        if r.levelno >= logging.WARNING and r.name.startswith(_WATCHED)
    ]
    assert not warnings, f"{demo_id}: the demo install logged warnings:\n" + "\n".join(warnings[:40])
    # The flag does not outlive the seed.
    assert RECORDING_DEMO_HISTORY.get() is False
