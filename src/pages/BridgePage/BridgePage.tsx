import {
  Button,
  Card,
  Container,
  Flex,
  Group,
  NumberInput,
  Stack,
  Text,
  Title,
  UnstyledButton,
} from "@mantine/core";
import { IconArrowsSort, IconRefresh } from "@tabler/icons-react";
import { useState } from "react";
import s from "./BridgePage.module.scss";

export default function BridgePage() {
  const [amount, setAmount] = useState("");
  const [direction, setDirection] = useState<"deposit" | "withdraw">("deposit");
  const [isVechainBalanceFetching] = useState(false);

  return (
    <Container size="30rem" py="2rem">
      <Stack gap="md">
        <Stack gap="0" mb="lg" ta="center">
          <Title order={2}>Bridge Assets</Title>
          <Text c="dimmed">Transfer your tokens between VeChain and Thorra seamlessly</Text>
        </Stack>
        <Card withBorder radius="lg" mb="xs">
          <Stack gap="lg">
            <Flex gap="xs" align="center" style={{ userSelect: "none" }}>
              <Card withBorder radius="lg" p="sm" flex="1">
                <Group gap="xs">
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      background: "rgba(255, 255, 255, .1)",
                      borderRadius: "50%",
                    }}
                  />
                  <Stack gap="0">
                    <Text fz="sm" c="gray.6">
                      From
                    </Text>
                    <Title order={5}>{direction === "deposit" ? "VeChain" : "Thorra"}</Title>
                  </Stack>
                </Group>
              </Card>
              <IconArrowsSort
                onClick={() => setDirection(direction === "deposit" ? "withdraw" : "deposit")}
                style={{ cursor: "pointer", transform: "rotate(90deg)" }}
              />
              <Card withBorder radius="lg" p="sm" flex="1">
                <Group gap="xs">
                  <span
                    style={{
                      width: 40,
                      height: 40,
                      background: "rgba(255, 255, 255, .1)",
                      borderRadius: "50%",
                    }}
                  />
                  <Stack gap="0">
                    <Text fz="sm" c="gray.6">
                      To
                    </Text>
                    <Title order={5}>{direction === "deposit" ? "Thorra" : "VeChain"}</Title>
                  </Stack>
                </Group>
              </Card>
            </Flex>

            <Card withBorder radius="lg" py="4" pr="sm" pl="md" flex="1" className={s.card}>
              <Title order={5} mt="8" fw="500">
                Amount:
              </Title>
              <NumberInput
                className={s.input}
                placeholder="0"
                size="lg"
                radius="lg"
                mt="2"
                value={amount}
                onChange={(v) => setAmount(v.toString())}
                rightSectionWidth="auto"
                rightSection={
                  <Text mr="xs" size="xl">
                    VET
                  </Text>
                }
                rightSectionPointerEvents="auto"
                styles={{
                  input: {
                    border: "none",
                    background: "transparent",
                    padding: 0,
                    fontSize: "1.75rem",
                  },
                }}
              />
              {direction === "deposit" ? (
                <Group justify="flex-end" align="center" gap="xs" px="xs">
                  <Text size="sm" c="gray.6">
                    Balance:{" "}
                  </Text>
                  <UnstyledButton
                    style={{
                      width: 16,
                      height: 16,
                      display: "flex",
                      alignItems: "center",
                    }}
                    disabled={isVechainBalanceFetching}
                  >
                    <IconRefresh size="16" />
                  </UnstyledButton>
                </Group>
              ) : (
                <Group justify="flex-end" align="center" gap="xs" px="xs">
                  <Text size="sm" c="gray.6">
                    Balance: 0
                  </Text>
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
              )}
            </Card>

            <Text size="xs" c="dimmed" ta="center">
              {direction === "deposit"
                ? "Deposit will transfer your VET tokens from VeChain to thorra. Processing time is about 5 minutes."
                : "Withdrawal will transfer your VET from thorra to VeChain. Processing time may take between 30 minutes to 2 hours."}
            </Text>
          </Stack>
        </Card>
        <Button size="md" radius="md" fullWidth>
          Connect VeChain Wallet
        </Button>
        <Button size="md" radius="md" fullWidth>
          Connect Thorra Wallet
        </Button>
      </Stack>
    </Container>
  );
}
