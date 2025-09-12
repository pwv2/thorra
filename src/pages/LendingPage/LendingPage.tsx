import {
  ActionIcon,
  Badge,
  Button,
  Card,
  Container,
  Flex,
  Group,
  Image,
  Input,
  Loader,
  Stack,
  Table,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import {
  IconArrowLeft,
  IconCircle,
  IconRefresh,
  IconTrendingDown,
  IconTrendingUp,
} from "@tabler/icons-react";
import { useMemo, useState } from "react";
import s from "./LendingPage.module.scss";

export default function LendingPage() {
  const tokenList = [
    {
      value: "ETH",
      label: "Ethereum",
      icon_uri: null,
      supplyApy: "4.2%",
      borrowApy: "5.8%",
      supplied: "1,234.56",
      borrowed: "567.89",
      totalSupply: "$45,123,456",
      totalBorrow: "$23,456,789",
      utilizationRate: "52%",
      price: "$3,456.78",
    },
    {
      value: "USDT",
      label: "Tether",
      icon_uri: null,
      supplyApy: "3.8%",
      borrowApy: "4.5%",
      supplied: "10,000.00",
      borrowed: "2,500.00",
      totalSupply: "$78,912,345",
      totalBorrow: "$41,234,567",
      utilizationRate: "78%",
      price: "$1.00",
    },
    {
      value: "BTC",
      label: "Bitcoin",
      icon_uri: null,
      supplyApy: "2.1%",
      borrowApy: "3.2%",
      supplied: "0.5",
      borrowed: "0.1",
      totalSupply: "$12,345,678",
      totalBorrow: "$6,789,123",
      utilizationRate: "55%",
      price: "$65,432.10",
    },
    {
      value: "USDC",
      label: "USD Coin",
      icon_uri: null,
      supplyApy: "3.5%",
      borrowApy: "4.2%",
      supplied: "5,000.00",
      borrowed: "1,200.00",
      totalSupply: "$89,456,123",
      totalBorrow: "$47,823,456",
      utilizationRate: "53%",
      price: "$1.00",
    },
  ];

  const [currentView, setCurrentView] = useState<"list" | "detail">("list");
  const [selectedAsset, setSelectedAsset] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"deposit" | "withdraw" | "borrow" | "repay">(
    "deposit"
  );
  const [amount, setAmount] = useState("");
  const [isLoading] = useState(false);

  const selectedTokenData = useMemo(
    () => tokenList.find((token) => token.value === selectedAsset),
    [selectedAsset]
  );

  const handleAssetClick = (asset: string) => {
    setSelectedAsset(asset);
    setCurrentView("detail");
    setAmount("");
  };

  const handleBackToList = () => {
    setCurrentView("list");
    setSelectedAsset(null);
    setAmount("");
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
  };

  const formatNumber = (num: string) => {
    return parseFloat(num).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  if (currentView === "list") {
    return (
      <Container size="60rem" py="2rem">
        <Stack gap="lg">
          {/* Header */}
          <div>
            <Title order={2} mb="xs">
              Lending Markets
            </Title>
            <Text c="dimmed">Supply or borrow assets to earn yield</Text>
          </div>

          {/* Portfolio Overview */}
          <Card withBorder radius="lg" p="md">
            <Group grow>
              <Stack gap="0">
                <Text size="sm" c="dimmed">
                  Total Supplied
                </Text>
                <Text size="xl" fw={700} c="green">
                  $12,345.67
                </Text>
              </Stack>
              <Stack gap="0">
                <Text size="sm" c="dimmed">
                  Total Borrowed
                </Text>
                <Text size="xl" fw={700} c="red">
                  $3,456.78
                </Text>
              </Stack>
              <Stack gap="0">
                <Text size="sm" c="dimmed">
                  APY
                </Text>
                <Text size="xl" fw={700} c="green">
                  +2.8%
                </Text>
              </Stack>
            </Group>
          </Card>

          {/* Asset List */}
          <Card withBorder radius="lg" p={0}>
            <Table>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Asset</Table.Th>
                  <Table.Th>Total Supply</Table.Th>
                  <Table.Th>Supply APY</Table.Th>
                  <Table.Th>Total Borrow</Table.Th>
                  <Table.Th>Borrow APY</Table.Th>
                  <Table.Th>Your Supply</Table.Th>
                  <Table.Th>Your Borrow</Table.Th>
                  <Table.Th></Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {tokenList.map((token) => (
                  <Table.Tr key={token.value} className={s.assetRow}>
                    <Table.Td>
                      <Flex align="center" gap="sm">
                        {token.icon_uri ? (
                          <Image src={token.icon_uri} width={32} height={32} alt={token.value} />
                        ) : (
                          <IconCircle size={32} />
                        )}
                        <div>
                          <Text size="sm" fw={600}>
                            {token.value}
                          </Text>
                          <Text size="xs" c="dimmed">
                            {token.label}
                          </Text>
                        </div>
                      </Flex>
                    </Table.Td>
                    <Table.Td>
                      <div>
                        <Text size="sm" fw={500}>
                          {token.totalSupply}
                        </Text>
                        <Text size="xs" c="dimmed">
                          {token.utilizationRate} utilized
                        </Text>
                      </div>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color="green" size="sm" pt="1">
                        <Group gap="0" align="center">
                          <IconTrendingUp size={12} style={{ marginRight: 4 }} />
                          <Text size="xs">{token.supplyApy}</Text>
                        </Group>
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {token.totalBorrow}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Badge variant="light" color="red" size="sm" pt="1">
                        <Group gap="0" align="center">
                          <IconTrendingDown size={12} style={{ marginRight: 4 }} />
                          <Text size="xs">{token.borrowApy}</Text>
                        </Group>
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {parseFloat(token.supplied) > 0
                          ? `${formatNumber(token.supplied)} ${token.value}`
                          : "-"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="sm" fw={500}>
                        {parseFloat(token.borrowed) > 0
                          ? `${formatNumber(token.borrowed)} ${token.value}`
                          : "-"}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Button
                        size="compact-xs"
                        variant="light"
                        onClick={() => handleAssetClick(token.value)}
                      >
                        Manage
                      </Button>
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

  // Detail View
  return (
    <Container size="30rem" py="2rem">
      <Stack gap="md">
        {/* Header with Back Button */}
        <Flex align="center" gap="md" mb="lg">
          <ActionIcon variant="subtle" size="lg" onClick={handleBackToList}>
            <IconArrowLeft size={20} />
          </ActionIcon>
          <div>
            <Title order={3}>{selectedTokenData?.label}</Title>
            <Text c="dimmed">Manage your {selectedAsset} position</Text>
          </div>
        </Flex>

        {/* Asset Info Card */}
        <Card withBorder radius="lg">
          <Stack gap="xs">
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Current Price
              </Text>
              <Text size="sm">{selectedTokenData?.price}</Text>
            </Flex>
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Your Supply
              </Text>
              <Text size="sm">
                {selectedTokenData?.supplied} {selectedAsset}
              </Text>
            </Flex>
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Your Borrow
              </Text>
              <Text size="sm">
                {selectedTokenData?.borrowed} {selectedAsset}
              </Text>
            </Flex>
          </Stack>
        </Card>

        {/* Tab Selector */}
        <Card withBorder radius="lg" p="md">
          <Stack gap="md">
            {/* Section Headers */}
            <Group grow>
              <Stack gap="xs">
                <Text size="xs" fw={600} c="dimmed" ta="center">
                  SUPPLY
                </Text>
                <Button.Group>
                  <Button
                    variant={activeTab === "deposit" ? "filled" : "outline"}
                    onClick={() => setActiveTab("deposit")}
                    fullWidth
                    radius="md"
                    size="sm"
                  >
                    Deposit
                  </Button>
                  <Button
                    variant={activeTab === "withdraw" ? "filled" : "outline"}
                    onClick={() => setActiveTab("withdraw")}
                    fullWidth
                    radius="md"
                    size="sm"
                  >
                    Withdraw
                  </Button>
                </Button.Group>
              </Stack>

              <Stack gap="xs">
                <Text size="xs" fw={600} c="dimmed" ta="center">
                  BORROW
                </Text>
                <Button.Group>
                  <Button
                    variant={activeTab === "borrow" ? "filled" : "outline"}
                    onClick={() => setActiveTab("borrow")}
                    fullWidth
                    radius="md"
                    size="sm"
                  >
                    Borrow
                  </Button>
                  <Button
                    variant={activeTab === "repay" ? "filled" : "outline"}
                    onClick={() => setActiveTab("repay")}
                    fullWidth
                    radius="md"
                    size="sm"
                  >
                    Repay
                  </Button>
                </Button.Group>
              </Stack>
            </Group>

            {/* Action Description */}
            <Text
              size="xs"
              c="dimmed"
              ta="center"
              p="xs"
              bg="dark.7"
              style={{ borderRadius: "6px" }}
            >
              {activeTab === "deposit" && "Add assets to your supply and start earning interest"}
              {activeTab === "withdraw" && "Remove assets from your supply position"}
              {activeTab === "borrow" && "Borrow assets against your collateral"}
              {activeTab === "repay" && "Pay back your outstanding borrowed assets"}
            </Text>
          </Stack>
        </Card>

        {/* Token Selection and Amount Input */}
        <Card withBorder radius="lg" className={s.card}>
          <Flex align="center" justify="space-between" mb="md">
            <Title order={6}>
              {activeTab === "deposit" && "Deposit Amount"}
              {activeTab === "withdraw" && "Withdraw Amount"}
              {activeTab === "borrow" && "Borrow Amount"}
              {activeTab === "repay" && "Repay Amount"}
            </Title>
            <Flex align="center" gap="xs">
              {selectedTokenData?.icon_uri ? (
                <Image
                  src={selectedTokenData.icon_uri}
                  width={20}
                  height={20}
                  alt={selectedTokenData.value}
                />
              ) : (
                <IconCircle size={20} />
              )}
              <Text fw={600}>{selectedAsset}</Text>
            </Flex>
          </Flex>

          <Input.Wrapper>
            <Input
              variant="unstyled"
              value={amount}
              onChange={(e) => handleAmountChange(e.target.value)}
              placeholder="0"
              rightSection={isLoading && <Loader size={20} />}
              styles={{ input: { fontSize: 28, background: "none" } }}
              className={s.amountInput}
            />
            <Group justify="space-between" align="center">
              <Text fz="13" c="rgba(255, 255, 255, 0.4)">
                {activeTab === "deposit" && `Wallet Balance: ${selectedTokenData?.supplied || "0"}`}
                {activeTab === "withdraw" && `Supplied: ${selectedTokenData?.supplied || "0"}`}
                {activeTab === "borrow" && `Available: ${selectedTokenData?.supplied || "0"}`}
                {activeTab === "repay" && `Borrowed: ${selectedTokenData?.borrowed || "0"}`}
              </Text>
              <Group gap="xs">
                <UnstyledButton
                  onClick={() => setAmount("25")}
                  style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.6)" }}
                >
                  25%
                </UnstyledButton>
                <UnstyledButton
                  onClick={() => setAmount("50")}
                  style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.6)" }}
                >
                  50%
                </UnstyledButton>
                <UnstyledButton
                  onClick={() => setAmount("100")}
                  style={{ fontSize: "12px", color: "rgba(255, 255, 255, 0.6)" }}
                >
                  MAX
                </UnstyledButton>
                <UnstyledButton
                  style={{
                    width: 16,
                    height: 16,
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <IconRefresh size="16" />
                </UnstyledButton>
              </Group>
            </Group>
          </Input.Wrapper>
        </Card>

        {/* Lending Stats */}
        <Card withBorder radius="lg">
          <Stack gap="xs">
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                {(activeTab === "deposit" || activeTab === "withdraw") && "Supply APY"}
                {(activeTab === "borrow" || activeTab === "repay") && "Borrow APY"}
              </Text>
              <Text
                size="sm"
                c={activeTab === "deposit" || activeTab === "withdraw" ? "green" : "red"}
              >
                {activeTab === "deposit" || activeTab === "withdraw"
                  ? selectedTokenData?.supplyApy
                  : selectedTokenData?.borrowApy}
              </Text>
            </Flex>

            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Health Factor
              </Text>
              <Text size="sm" c="green">
                2.45
              </Text>
            </Flex>

            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Liquidation Threshold
              </Text>
              <Text size="sm">80%</Text>
            </Flex>

            {activeTab === "borrow" && (
              <Flex align="center" justify="space-between">
                <Text fw="700" size="sm">
                  Available to Borrow
                </Text>
                <Text size="sm">
                  {selectedTokenData?.supplied || "0"} {selectedAsset}
                </Text>
              </Flex>
            )}

            {activeTab === "withdraw" && (
              <Flex align="center" justify="space-between">
                <Text fw="700" size="sm">
                  Available to Withdraw
                </Text>
                <Text size="sm">
                  {selectedTokenData?.supplied || "0"} {selectedAsset}
                </Text>
              </Flex>
            )}

            {activeTab === "repay" && (
              <Flex align="center" justify="space-between">
                <Text fw="700" size="sm">
                  Outstanding Debt
                </Text>
                <Text size="sm">
                  {selectedTokenData?.borrowed || "0"} {selectedAsset}
                </Text>
              </Flex>
            )}
          </Stack>
        </Card>

        <Button size="md" radius="md" fullWidth disabled={!amount || parseFloat(amount) <= 0}>
          {activeTab === "deposit" && `Deposit ${selectedAsset}`}
          {activeTab === "withdraw" && `Withdraw ${selectedAsset}`}
          {activeTab === "borrow" && `Borrow ${selectedAsset}`}
          {activeTab === "repay" && `Repay ${selectedAsset}`}
        </Button>

        <Button variant="subtle" size="sm" fullWidth onClick={handleBackToList}>
          Back to Markets
        </Button>
      </Stack>
    </Container>
  );
}
