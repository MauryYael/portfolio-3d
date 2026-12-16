//les champs de l'api github que j'utilise
export interface GithubRepo{
    id: number
    name: string
    description : string |null
    html_url: string
    language: string |null
    stargazers_count: number
    updated_at: string
}
