import {
  Badge,
  Button,
  Card,
  Container,
  Flex,
  Group,
  Input,
  Select,
  Stack,
  Table,
  Text,
  Title,
} from "@mantine/core";
import { IconCircle, IconFilter, IconSearch, IconStar, IconTrendingUp } from "@tabler/icons-react";

export default function EarnPage() {
  const earnOpportunities = [
    {
      id: 1,
      action: "Stack osBGT / sWBERA",
      platform: "Thorra",
      type: "Liquidity Pool",
      apr: "104.5%",
      tvl: "$2.3M",
      featured: true,
      tokens: ["BGT", "WBERA"],
    },
    {
      id: 2,
      action: "Supply USDC",
      platform: "Thorra",
      type: "Lending",
      apr: "8.2%",
      tvl: "$15.7M",
      featured: false,
      tokens: ["USDC"],
    },
    {
      id: 3,
      action: "ETH / USDT LP",
      platform: "Thorra",
      type: "Liquidity Pool",
      apr: "24.8%",
      tvl: "$5.1M",
      featured: true,
      tokens: ["ETH", "USDT"],
    },
    {
      id: 4,
      action: "Stake BTC",
      platform: "External",
      type: "Staking",
      apr: "6.5%",
      tvl: "$42.8M",
      featured: false,
      tokens: ["BTC"],
    },
  ];

  return (
    <Container size="70rem" py="2rem">
      <Stack gap="xl">
        {/* Header */}
        <div>
          <Title order={2}>Earn Opportunities</Title>
          <Text c="dimmed">Discover the best yield opportunities across DeFi protocols</Text>
        </div>

        {/* Stats Overview */}
        <Card withBorder radius="lg" p="md">
          <Group grow>
            <Stack gap="0">
              <Text size="sm" c="dimmed">
                Total Value Locked
              </Text>
              <Text size="xl" fw={700}>
                $65.9M
              </Text>
            </Stack>
            <Stack gap="0">
              <Text size="sm" c="dimmed">
                Average APR
              </Text>
              <Text size="xl" fw={700} c="green">
                36.0%
              </Text>
            </Stack>
            <Stack gap="0">
              <Text size="sm" c="dimmed">
                Active Strategies
              </Text>
              <Text size="xl" fw={700}>
                247
              </Text>
            </Stack>
            <Stack gap="0">
              <Text size="sm" c="dimmed">
                Your Earnings
              </Text>
              <Text size="xl" fw={700} c="green">
                $1,234.56
              </Text>
            </Stack>
          </Group>
        </Card>

        {/* Search and Filters */}
        <Card withBorder radius="lg" p="md">
          <Group grow>
            <Input
              placeholder="Search opportunities..."
              leftSection={<IconSearch size={16} />}
              size="sm"
              radius="md"
            />
            <Select
              placeholder="Filter by platform"
              data={["All Platforms", "Thorra", "External"]}
              defaultValue="All Platforms"
              leftSection={<IconFilter size={16} />}
              size="sm"
              radius="md"
            />
            <Select
              placeholder="Filter by type"
              data={["All Types", "Liquidity Pool", "Lending", "Staking"]}
              defaultValue="All Types"
              size="sm"
              radius="md"
            />
          </Group>
        </Card>

        {/* Opportunities List */}
        <Card withBorder radius="lg" p={0}>
          <Table>
            <Table.Thead>
              <Table.Tr>
                <Table.Th pl="md">Opportunity</Table.Th>
                <Table.Th>Platform</Table.Th>
                <Table.Th>Type</Table.Th>
                <Table.Th>APR</Table.Th>
                <Table.Th>TVL</Table.Th>
                <Table.Th></Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {earnOpportunities.map((opportunity) => (
                <Table.Tr key={opportunity.id} style={{ cursor: "pointer" }}>
                  <Table.Td>
                    <Flex align="center" gap="xs">
                      <Group gap="xs">
                        {opportunity.tokens.map((token, index) => (
                          <div
                            key={token}
                            style={{ position: "relative", marginLeft: index > 0 ? -8 : 0 }}
                          >
                            <IconCircle size={28} style={{ color: "#666" }} />
                          </div>
                        ))}
                      </Group>
                      <div>
                        <Flex align="center" gap="xs">
                          <Text size="sm" fw={600}>
                            {opportunity.action}
                          </Text>
                          {opportunity.featured && (
                            <IconStar size={14} style={{ color: "#ffd43b" }} />
                          )}
                        </Flex>
                        <Text size="xs" c="dimmed">
                          {opportunity.tokens.join(" • ")}
                        </Text>
                      </div>
                    </Flex>
                  </Table.Td>
                  <Table.Td>
                    <Badge
                      variant={opportunity.platform === "Thorra" ? "filled" : "light"}
                      size="sm"
                      color={opportunity.platform === "Thorra" ? "thorra" : "gray"}
                    >
                      {opportunity.platform}
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" c="dimmed">
                      {opportunity.type}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Flex align="center" gap="xs">
                      <IconTrendingUp size={14} style={{ color: "#51cf66" }} />
                      <Text size="sm" fw={600} c="green">
                        {opportunity.apr}
                      </Text>
                    </Flex>
                  </Table.Td>
                  <Table.Td>
                    <Text size="sm" fw={500}>
                      {opportunity.tvl}
                    </Text>
                  </Table.Td>
                  <Table.Td>
                    <Flex align="center" justify="flex-end" gap="sm">
                      <Button size="compact-xs" variant="light">
                        View Details
                      </Button>
                    </Flex>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        </Card>
      </Stack>
    </Container>
  );
}
