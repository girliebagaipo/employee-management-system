
import { useState } from 'react'
import {
    Badge,
    Button,
    Dialog,
    Portal,
    Table,
    Text,
    VStack,
} from '@chakra-ui/react'
import { LuTrash2 } from 'react-icons/lu'
import { USER_FIELDS, type AppUser } from '@/types/user'

interface UserTableProps {
    users: AppUser[]
    onDelete: (user: AppUser) => Promise<boolean>
}

export default function UserTable({ users, onDelete }: UserTableProps) {
    const [selectedUser, setSelectedUser] = useState<AppUser | null>(null)
    const [deleting, setDeleting] = useState(false)

    const handleDelete = async () => {
        if (!selectedUser || deleting) return

        setDeleting(true)

        try {
            const success = await onDelete(selectedUser)

            if (success) {
                setSelectedUser(null)
            }
        } finally {
            setDeleting(false)
        }
    }

    if (users.length === 0) {
        return (
            <Text
                fontSize="0.875rem"
                color="fg.muted"
                py="2rem"
                textAlign="center"
            >
                No users found.
            </Text>
        )
    }

    return (
        <>
            <Table.ScrollArea borderWidth="1px" borderRadius="sm" bg="bg.panel">
                <Table.Root size={{ base: 'sm', md: 'md' }} interactive>
                    <Table.Header bg="bg.subtle">
                        <Table.Row>
                            {USER_FIELDS.map((col) => (
                                <Table.ColumnHeader
                                    key={col.key}
                                    whiteSpace="nowrap"
                                    fontSize="0.8125rem"
                                >
                                    {col.label}
                                </Table.ColumnHeader>
                            ))}
                            <Table.ColumnHeader
                                whiteSpace="nowrap"
                                fontSize="0.8125rem"
                            >
                                Role
                            </Table.ColumnHeader>
                            <Table.ColumnHeader
                                whiteSpace="nowrap"
                                fontSize="0.8125rem"
                            >
                                Actions
                            </Table.ColumnHeader>
                        </Table.Row>
                    </Table.Header>

                    <Table.Body>
                        {users.map((u) => (
                            <Table.Row key={u.id}>
                                {USER_FIELDS.map((col) => (
                                    <Table.Cell
                                        key={col.key}
                                        whiteSpace="nowrap"
                                        fontSize="0.875rem"
                                    >
                                        {u[col.key] || '—'}
                                    </Table.Cell>
                                ))}

                                <Table.Cell whiteSpace="nowrap">
                                    <Badge
                                        size="sm"
                                        colorPalette={u.is_admin ? 'blue' : 'gray'}
                                    >
                                        {u.is_admin ? 'Admin' : 'Non-Admin'}
                                    </Badge>
                                </Table.Cell>

                                <Table.Cell>
                                    <Button
                                        size="xs"
                                        colorPalette="red"
                                        variant="outline"
                                        onClick={() => setSelectedUser(u)}
                                    >
                                        <LuTrash2 />
                                        Delete
                                    </Button>
                                </Table.Cell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table.Root>
            </Table.ScrollArea>

            <Dialog.Root
                open={!!selectedUser}
                onOpenChange={(details) => {
                    if (!details.open && !deleting) {
                        setSelectedUser(null)
                    }
                }}
            >
                <Portal>
                    <Dialog.Backdrop />
                    <Dialog.Positioner>
                        <Dialog.Content>
                            <Dialog.Header>
                                <Dialog.Title>Confirm User Deletion</Dialog.Title>
                            </Dialog.Header>

                            <Dialog.Body>
                                <VStack align="start" gap="2">
                                    <Text>
                                        Are you sure you want to delete this user's
                                        login account?
                                    </Text>

                                    {selectedUser && (
                                        <Text fontWeight="semibold">
                                            {selectedUser.full_name}
                                        </Text>
                                    )}

                                    <Text fontSize="sm" color="fg.muted">
                                        The employee record will not be deleted.
                                        This action cannot be undone.
                                    </Text>
                                </VStack>
                            </Dialog.Body>

                            <Dialog.Footer>
                                <Button
                                    variant="outline"
                                    onClick={() => setSelectedUser(null)}
                                    disabled={deleting}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    colorPalette="red"
                                    onClick={handleDelete}
                                    loading={deleting}
                                >
                                    Delete User
                                </Button>
                            </Dialog.Footer>
                        </Dialog.Content>
                    </Dialog.Positioner>
                </Portal>
            </Dialog.Root>
        </>
    )
}
