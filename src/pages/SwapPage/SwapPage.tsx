import {
  Button,
  Card,
  Center,
  Container,
  Flex,
  Image,
  Input,
  Loader,
  Select,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { IconArrowsSort, IconCircle } from "@tabler/icons-react";
import { useMemo, useState } from "react";
import s from "./SwapPage.module.scss";

export default function SwapPage() {
  const fromTokenList = [
    {
      value: "ETH",
      label: "Ethereum",
      icon_uri: null,
    },
    { value: "BTC", label: "Bitcoin", icon_uri: null },
    {
      value: "USDT",
      label: "Tether",
      icon_uri: null,
    },
  ];
  const isLoading = false;

  const [fromToken, setFromToken] = useState("ETH");
  const [toToken, setToToken] = useState("BTC");

  const fromTokenData = useMemo(
    () => fromTokenList.find((token) => token.value === fromToken),
    [fromToken]
  );

  const toTokenData = useMemo(
    () => fromTokenList.find((token) => token.value === toToken),
    [toToken]
  );

  const toTokenList = useMemo(
    () => fromTokenList.filter((token) => token.value !== fromToken),
    [fromToken]
  );

  const [fromTokenAmount, setFromTokenAmount] = useState(0);
  const [toTokenAmount] = useState(0);

  const handleFromAmountChange = (value: string) => {
    const parsedValue = parseFloat(value);
    setFromTokenAmount(isNaN(parsedValue) ? 0 : parsedValue);
  };

  return (
    <Container size="30rem" py="2rem">
      <Stack gap="md">
        <Stack gap="0" mb="lg" ta="center">
          <Title order={2}>Swap Tokens</Title>
          <Text c="dimmed">Trade crypto assets instantly at the best rates</Text>
        </Stack>
        <Card withBorder radius="lg" className={s.card}>
          <Flex align="center" justify="space-between">
            <Title order={6} c="dimmed">
              From
            </Title>
            <Select
              leftSectionPointerEvents="none"
              leftSection={
                fromTokenData?.icon_uri ? (
                  <Image
                    src={fromTokenData.icon_uri}
                    width={20}
                    height={20}
                    alt={fromTokenData.value}
                  />
                ) : (
                  <IconCircle size={20} />
                )
              }
              w={140}
              radius="md"
              value={fromToken}
              data={fromTokenList}
              onChange={(t) => setFromToken(t!)}
              allowDeselect={false}
            />
          </Flex>
          <Stack gap="xs">
            <Input.Wrapper>
              <Input
                variant="unstyled"
                value={fromTokenAmount}
                onChange={(e) => handleFromAmountChange(e.target.value)}
                placeholder="0.00"
                rightSection={isLoading && <Loader size={20} />}
                styles={{ input: { fontSize: 32, fontWeight: 600, background: "none" } }}
                className={`${s.fromInput} ${s.amountInput}`}
              />
            </Input.Wrapper>
            <Flex justify="space-between" align="center">
              <Text size="sm" c="dimmed" className={s.balanceText}>
                Balance: 0.00 {fromToken}
              </Text>
              <Text size="sm" c="dimmed">
                ~$0.00
              </Text>
            </Flex>
          </Stack>
        </Card>
        <Center>
          <UnstyledButton>
            <IconArrowsSort size={24} style={{ verticalAlign: "bottom" }} />
          </UnstyledButton>
        </Center>
        <Card withBorder radius="lg" className={s.card}>
          <Flex align="center" justify="space-between">
            <Title order={6} c="dimmed">
              To
            </Title>
            <Select
              leftSectionPointerEvents="none"
              leftSection={
                toTokenData?.icon_uri ? (
                  <Image
                    src={toTokenData.icon_uri}
                    width={20}
                    height={20}
                    alt={toTokenData.value}
                  />
                ) : (
                  <IconCircle size={20} />
                )
              }
              w={140}
              radius="md"
              value={toToken}
              data={toTokenList}
              onChange={(v) => setToToken(v!)}
              allowDeselect={false}
            />
          </Flex>
          <Stack gap="xs">
            <Input.Wrapper>
              <Input
                variant="unstyled"
                value={toTokenAmount}
                disabled
                placeholder="0.00"
                styles={{ input: { fontSize: 32, fontWeight: 600, background: "none" } }}
                className={s.amountInput}
              />
            </Input.Wrapper>
            <Flex justify="space-between" align="center">
              <Text size="sm" c="dimmed" className={s.balanceText}>
                Balance: 0.00 {toToken}
              </Text>
              <Text size="sm" c="dimmed">
                ~$0.00
              </Text>
            </Flex>
          </Stack>
        </Card>

        <Card withBorder radius="lg" mt="md">
          <Stack gap="xs">
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Slippage
              </Text>
              <Button.Group>
                <Button size="compact-xs" bg="dark.3" fw="500">
                  1%
                </Button>
                <Button size="compact-xs" bg="dark.4" fw="500">
                  3%
                </Button>
                <Button size="compact-xs" bg="dark.4" fw="500">
                  5%
                </Button>
              </Button.Group>
            </Flex>
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Price
              </Text>
              <Text size="sm">
                {!!fromTokenData && !!toTokenData ? `1 ${fromToken} ≈ 1 ${toToken}` : "-"}
              </Text>
            </Flex>
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Swap Fees
              </Text>
              <Text size="sm">0.1%</Text>
            </Flex>
            <Flex align="center" justify="space-between">
              <Text fw="700" size="sm">
                Price Impact
              </Text>
              <Text size="sm">0%</Text>
            </Flex>
          </Stack>
        </Card>

        <Button size="md" radius="md" fullWidth>
          Swap
        </Button>
      </Stack>
    </Container>
  );
}
