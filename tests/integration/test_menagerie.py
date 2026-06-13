from gltest import get_contract_factory
from gltest.assertions import tx_execution_succeeded

ELEMENTS = ["EMBER", "TIDE", "GALE", "STONE", "SPARK", "SHADE", "BLOOM", "FROST"]
RARITIES = ["COMMON", "UNCOMMON", "RARE", "EPIC", "MYTHIC"]


def test_summon_consensus():
    factory = get_contract_factory("Menagerie")
    contract = factory.deploy(args=[])

    # The AI consensus write: generate a creature. Authoritative traits are
    # derived deterministically; the LLM only writes flavor, so validators agree.
    rc = contract.summon(args=["a clockwork heron that hoards stolen minutes"]).transact()
    assert tx_execution_succeeded(rc)

    creatures = contract.get_creatures(args=[0]).call()
    assert len(creatures) == 1
    c = creatures[0]
    assert c["element"] in ELEMENTS
    assert c["rarity"] in RARITIES
    assert int(c["power"]) > 0
    assert len(str(c["name"])) >= 1
    assert len(str(c["lore"])) >= 1

    stats = contract.get_stats(args=[]).call()
    assert int(stats["creatures"]) == 1
