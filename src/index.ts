interface ApiResponse<T> {
    data: T | null;
    error: string | null;
    status: number;
}

async function fetchData<T>(url: string): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    try {
        const res = await fetch(url, { signal: controller.signal });

        if (!res.ok) {
            clearTimeout(timeout);
            return {
                data: null,
                error: `Error a la hora de hacer la peticion: ${res.statusText}`,
                status: res.status,
            };
        }

        const body: unknown = await res.json();

        if (body === null || body === undefined) {
            clearTimeout(timeout);
            return {
                data: null,
                error: "Error en la peticion",
                status: res.status,
            };
        }

        clearTimeout(timeout);
        return {
            data: body as T,
            error: null,
            status: res.status,
        };
    } catch (error) {
        clearTimeout(timeout);
        const message = error instanceof Error ? error.message : "Fallo de red";
        return {
            data: null,
            error: `Fallo la conexion total: ${message}`,
            status: 0,
        };
    }
}

class ApiService<T> {
    constructor(private readonly endpoint: string) {}

    async getAll(): Promise<ApiResponse<T[]>> {
        return fetchData<T[]>(this.endpoint);
    }

    async getOne(id: number): Promise<ApiResponse<T>> {
        return fetchData<T>(`${this.endpoint}/${id}`);
    }
}

type User = {
    id: number;
    name: string;
    username: string;
    email: string;
};

type Post = {
    userId: number;
    id: number;
    title: string;
    body: string;
};

async function main(): Promise<void> {
    const userService = new ApiService<User>("https://jsonplaceholder.typicode.com/users");
    const postService = new ApiService<Post>("https://jsonplaceholder.typicode.com/posts");

    const users = await userService.getAll();
    console.log("getAll users ->", {
        status: users.status,
        error: users.error,
        total: users.data?.length ?? 0,
    });

    const oneUser = await userService.getOne(1);
    console.log("getOne user 1 ->", {
        status: oneUser.status,
        error: oneUser.error,
        name: oneUser.data?.name,
    });

    const invalidUser = await userService.getOne(99999);
    console.log("getOne user invalido ->", {
        status: invalidUser.status,
        error: invalidUser.error,
        data: invalidUser.data,
    });

    const posts = await postService.getAll();
    console.log("getAll posts ->", {
        status: posts.status,
        error: posts.error,
        total: posts.data?.length ?? 0,
    });

    const onePost = await postService.getOne(1);
    console.log("getOne post 1 ->", {
        status: onePost.status,
        error: onePost.error,
        title: onePost.data?.title,
    });
}

void main();